<?php

declare(strict_types=1);

namespace DesignOS\CompilerBlade;

use InvalidArgumentException;
use JsonException;
use RuntimeException;

final class BladeProjectGenerator
{
    /** @return array<string, mixed> */
    public static function load(string $configPath): array
    {
        $absolute = self::absolutePath($configPath, getcwd() ?: '.');
        if (!is_file($absolute) || !is_readable($absolute)) {
            throw new RuntimeException("Blade project config not found or unreadable: {$absolute}");
        }
        try {
            $project = json_decode((string) file_get_contents($absolute), true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException $exception) {
            throw new InvalidArgumentException('Blade project config is not valid JSON.', previous: $exception);
        }
        if (!is_array($project) || ($project['version'] ?? null) !== 1 || !is_array($project['components'] ?? null)) {
            throw new InvalidArgumentException('Blade project config must include version: 1 and a components array.');
        }
        $project['_configPath'] = $absolute;
        $project['_projectRoot'] = dirname($absolute);
        return $project;
    }

    /** @param array<string, mixed> $project
     *  @return array{output: string, count: int, components: array<string, string>, registry: array<string, mixed>}
     */
    public static function generate(array $project, ?string $outputOverride = null): array
    {
        $root = $project['_projectRoot'] ?? null;
        if (!is_string($root) || !is_dir($root)) {
            throw new InvalidArgumentException('Loaded Blade project is missing its source root.');
        }
        $namespace = $project['namespace'] ?? 'designos';
        if (!is_string($namespace) || preg_match('/^[A-Za-z][A-Za-z0-9_-]*$/', $namespace) !== 1) {
            throw new InvalidArgumentException('The Laravel view namespace must be a simple namespace identifier.');
        }

        $defaultOutput = dirname($root) . '/laravel-example-app/resources/views/vendor/' . $namespace;
        $output = self::absolutePath($outputOverride ?? $defaultOutput, getcwd() ?: '.');
        $viewsRoot = $output . '/blocks';
        $views = [];
        $registry = [];
        $plans = [];
        $seenTypes = [];
        $seenViews = [];

        foreach ($project['components'] as $component) {
            if (!is_array($component)) {
                throw new InvalidArgumentException('Each Blade component definition must be an object.');
            }
            $type = $component['type'] ?? null;
            $source = $component['source'] ?? null;
            $view = $component['view'] ?? null;
            if (!is_string($type) || trim($type) === '' || !is_string($source) || !is_string($view)) {
                throw new InvalidArgumentException('Each Blade component needs non-empty type, source, and view strings.');
            }
            if (isset($seenTypes[$type])) {
                throw new InvalidArgumentException("Duplicate Blade component type '{$type}'.");
            }
            if (preg_match('/^[A-Za-z][A-Za-z0-9._-]*$/', $view) !== 1 || str_contains($view, '..')) {
                throw new InvalidArgumentException("Invalid Laravel view name '{$view}'.");
            }
            if (isset($seenViews[$view])) {
                throw new InvalidArgumentException("Duplicate Laravel view name '{$view}'.");
            }

            $sourcePath = self::resolveWithin($root, $source, 'component source');
            if (!is_file($sourcePath) || !is_readable($sourcePath)) {
                throw new RuntimeException("Blade component source is missing or unreadable: {$source}");
            }
            $relativeView = str_replace('.', '/', $view) . '.blade.php';
            $destination = $viewsRoot . '/' . $relativeView;
            $views[$type] = $namespace . '::' . $view;
            $seenTypes[$type] = true;
            $seenViews[$view] = true;

            $manifestPath = $component['manifest'] ?? null;
            if ($manifestPath !== null && !is_string($manifestPath)) {
                throw new InvalidArgumentException("Manifest path for '{$type}' must be a string or null.");
            }
            if ($manifestPath === null) {
                $manifest = ['type' => $type, 'capabilities' => ['canHaveChildren' => $type === 'Page']];
            } else {
                $manifestFile = self::resolveWithin($root, $manifestPath, "manifest for '{$type}'");
                if (!is_file($manifestFile) || !is_readable($manifestFile)) {
                    throw new RuntimeException("Manifest for '{$type}' is missing or unreadable: {$manifestPath}");
                }
                try {
                    $manifest = json_decode((string) file_get_contents($manifestFile), true, 512, JSON_THROW_ON_ERROR);
                } catch (JsonException $exception) {
                    throw new InvalidArgumentException("Manifest for '{$type}' is not valid JSON.", previous: $exception);
                }
                if (!is_array($manifest) || ($manifest['type'] ?? null) !== $type) {
                    throw new InvalidArgumentException("Manifest type must match Blade component type '{$type}'.");
                }
            }
            $registry[$type] = $manifest;
            $plans[] = [
                'source' => $sourcePath,
                'view' => $relativeView,
            ];
        }

        if ($views === []) {
            throw new InvalidArgumentException('Blade project must define at least one component.');
        }

        $temporary = $output . '.tmp-' . bin2hex(random_bytes(6));
        try {
            if (!mkdir($temporary . '/blocks', 0775, true) && !is_dir($temporary . '/blocks')) {
                throw new RuntimeException("Could not create temporary output directory: {$temporary}");
            }
            foreach ($plans as $plan) {
                $destination = $temporary . '/' . $plan['view'];
                $directory = dirname($destination);
                if (!is_dir($directory) && !mkdir($directory, 0775, true) && !is_dir($directory)) {
                    throw new RuntimeException("Could not create Blade view directory: {$directory}");
                }
                if (!copy($plan['source'], $destination)) {
                    throw new RuntimeException("Could not copy Blade view to: {$destination}");
                }
            }
            self::writeJson($temporary . '/components.json', $views);
            self::writeJson($temporary . '/registry.json', $registry);
            if (file_put_contents($temporary . '/.designos-blade-output', "designos/compiler-blade\n", LOCK_EX) === false) {
                throw new RuntimeException('Could not mark generated Blade output directory.');
            }

            if (is_dir($output)) {
                $marker = $output . '/.designos-blade-output';
                if (!is_file($marker) || trim((string) file_get_contents($marker)) !== 'designos/compiler-blade') {
                    throw new RuntimeException("Refusing to replace an unowned output directory: {$output}");
                }
                self::removeDirectory($output);
            } elseif (file_exists($output)) {
                throw new RuntimeException("Output path exists and is not a directory: {$output}");
            }
            $parent = dirname($output);
            if (!is_dir($parent) && !mkdir($parent, 0775, true) && !is_dir($parent)) {
                throw new RuntimeException("Could not create output parent directory: {$parent}");
            }
            if (!rename($temporary, $output)) {
                throw new RuntimeException("Could not move generated output into place: {$output}");
            }
        } catch (\Throwable $exception) {
            if (is_dir($temporary)) {
                self::removeDirectory($temporary);
            }
            throw $exception;
        }

        return ['output' => $output, 'count' => count($views), 'components' => $views, 'registry' => $registry];
    }

    private static function resolveWithin(string $root, string $path, string $label): string
    {
        if ($path === '' || self::isAbsolutePath($path) || str_contains($path, "\0")) {
            throw new InvalidArgumentException("Invalid relative {$label} path '{$path}'.");
        }
        $candidate = self::absolutePath($path, $root);
        $realRoot = realpath($root);
        $realCandidate = realpath($candidate);
        if ($realRoot === false || $realCandidate === false || !self::isWithinRoot($realCandidate, $realRoot)) {
            throw new InvalidArgumentException("{$label} path must resolve within the Blade project: {$path}");
        }
        return $realCandidate;
    }

    private static function absolutePath(string $path, string $base): string
    {
        if ($path === '') {
            return $base;
        }
        $absolute = self::isAbsolutePath($path)
            ? $path
            : rtrim($base, '/\\') . DIRECTORY_SEPARATOR . $path;
        if (DIRECTORY_SEPARATOR === '\\') {
            $absolute = str_replace('/', '\\', $absolute);
        }
        $resolved = realpath($absolute);
        if ($resolved !== false) {
            return $resolved;
        }
        $parent = realpath(dirname($absolute));
        return ($parent === false ? dirname($absolute) : $parent) . DIRECTORY_SEPARATOR . basename($absolute);
    }

    private static function isAbsolutePath(string $path): bool
    {
        return str_starts_with($path, '/')
            || str_starts_with($path, '\\')
            || preg_match('/^[A-Za-z]:[\\\\\/]/', $path) === 1;
    }

    private static function isWithinRoot(string $candidate, string $root): bool
    {
        $root = rtrim($root, '/\\');
        $prefix = ($root === '' ? DIRECTORY_SEPARATOR : $root . DIRECTORY_SEPARATOR);
        if (DIRECTORY_SEPARATOR === '\\') {
            return strncasecmp($candidate, $prefix, strlen($prefix)) === 0;
        }
        return str_starts_with($candidate, $prefix);
    }

    /** @param array<string, mixed> $value */
    private static function writeJson(string $path, array $value): void
    {
        $json = json_encode($value, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        if (file_put_contents($path, $json . PHP_EOL, LOCK_EX) === false) {
            throw new RuntimeException("Could not write generated registry file: {$path}");
        }
    }

    private static function removeDirectory(string $path): void
    {
        if (!is_dir($path)) {
            return;
        }
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($path, \FilesystemIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::CHILD_FIRST,
        );
        foreach ($iterator as $item) {
            $item->isDir() ? rmdir($item->getPathname()) : unlink($item->getPathname());
        }
        rmdir($path);
    }
}
