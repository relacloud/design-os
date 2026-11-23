<?php

declare(strict_types=1);

namespace App\Support;

use RuntimeException;

final class GeneratedComponentRegistry
{
    /** @return array{components: array<string, string>, registry: array<string, mixed>} */
    public function load(): array
    {
        $root = resource_path('views/vendor/' . config('designos.view_namespace', 'designos'));
        $components = $this->readJson($root . '/components.json');
        $registry = $this->readJson($root . '/registry.json');

        foreach ($components as $type => $view) {
            if (!is_string($type) || !is_string($view) || !str_starts_with($view, config('designos.view_namespace', 'designos') . '::')) {
                throw new RuntimeException('Generated DesignOS components registry contains an invalid view mapping.');
            }
            if (preg_match('/^[A-Za-z][A-Za-z0-9._-]*::[A-Za-z][A-Za-z0-9._-]*$/', $view) !== 1 || str_contains($view, '..')) {
                throw new RuntimeException("Generated DesignOS view mapping for '{$type}' is invalid.");
            }
        }

        return ['components' => $components, 'registry' => $registry];
    }

    /** @return array<string, mixed> */
    private function readJson(string $path): array
    {
        if (!is_file($path) || !is_readable($path)) {
            throw new RuntimeException("Generated DesignOS registry is missing: {$path}. Run the Blade generator.");
        }
        try {
            $decoded = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException $exception) {
            throw new RuntimeException("Generated DesignOS registry is invalid JSON: {$path}", previous: $exception);
        }
        if (!is_array($decoded)) {
            throw new RuntimeException("Generated DesignOS registry must be a JSON object: {$path}");
        }
        return $decoded;
    }
}
