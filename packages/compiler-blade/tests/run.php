<?php

declare(strict_types=1);

require dirname(__DIR__) . '/src/BladeProjectGenerator.php';

use DesignOS\CompilerBlade\BladeProjectGenerator;

$assert = static function (bool $condition, string $message): void {
    if (!$condition) {
        throw new RuntimeException($message);
    }
};

$root = sys_get_temp_dir() . '/designos-blade-generator-' . bin2hex(random_bytes(6));
mkdir($root . '/project/components', 0775, true);
mkdir($root . '/output-parent', 0775, true);
file_put_contents($root . '/project/components/hero.blade.php', '<section>{{ $props[\'headline\'] ?? \'\' }}</section>');
file_put_contents($root . '/project/components/hero.json', json_encode([
    'type' => 'hero',
    'slots' => [],
    'capabilities' => ['canHaveChildren' => false],
], JSON_THROW_ON_ERROR));
file_put_contents($root . '/project/project.json', json_encode([
    'version' => 1,
    'namespace' => 'designos',
    'components' => [[
        'type' => 'hero',
        'source' => 'components/hero.blade.php',
        'view' => 'blocks.hero',
        'manifest' => 'components/hero.json',
    ]],
], JSON_THROW_ON_ERROR));

$portableRoot = str_replace('\\', '/', $root);
$project = BladeProjectGenerator::load($portableRoot . '/project/project.json');
$outputPath = $portableRoot . '/output-parent/views/designos';
$result = BladeProjectGenerator::generate($project, $outputPath);
$assert($result['count'] === 1, 'Should generate exactly one component.');
$assert($result['components']['hero'] === 'designos::blocks.hero', 'Should emit a Laravel namespaced view identifier.');
$assert(is_file($root . '/output-parent/views/designos/blocks/hero.blade.php'), 'Should copy Blade source into view namespace directory.');
$components = json_decode((string) file_get_contents($root . '/output-parent/views/designos/components.json'), true, 512, JSON_THROW_ON_ERROR);
$registry = json_decode((string) file_get_contents($root . '/output-parent/views/designos/registry.json'), true, 512, JSON_THROW_ON_ERROR);
$assert(($components['hero'] ?? null) === 'designos::blocks.hero', 'Generated components.json should map node type to view.');
$assert(($registry['hero']['capabilities']['canHaveChildren'] ?? null) === false, 'Generated registry should preserve manifest capabilities.');
$again = BladeProjectGenerator::generate($project, $outputPath);
$assert($again['count'] === 1, 'A generator-owned output should be safely replaceable.');

$isAbsolutePath = new ReflectionMethod(BladeProjectGenerator::class, 'isAbsolutePath');
$assert($isAbsolutePath->invoke(null, 'C:\\Users\\builder\\project.json'), 'Windows drive-letter paths with backslashes should be recognized as absolute.');
$assert($isAbsolutePath->invoke(null, 'D:/builder/project.json'), 'Windows drive-letter paths with forward slashes should be recognized as absolute.');
$assert($isAbsolutePath->invoke(null, '\\\\server\\share\\project.json'), 'Windows UNC network paths should be recognized as absolute.');
$assert(!$isAbsolutePath->invoke(null, 'C:project.json'), 'Drive-relative paths should not be mistaken for fully absolute paths.');

mkdir($root . '/output-parent/unowned', 0775, true);
file_put_contents($root . '/output-parent/unowned/keep.txt', 'keep');
try {
    BladeProjectGenerator::generate($project, $root . '/output-parent/unowned');
    throw new RuntimeException('An unowned output directory must not be replaced.');
} catch (RuntimeException $exception) {
    $assert(str_contains($exception->getMessage(), 'Refusing to replace'), 'Unowned output should fail with a clear ownership error.');
}
$assert(is_file($root . '/output-parent/unowned/keep.txt'), 'Refusing an unowned directory must preserve its contents.');

$windowsAbsoluteSource = $project;
$windowsAbsoluteSource['components'][0]['source'] = 'C:\\outside.blade.php';
try {
    BladeProjectGenerator::generate($windowsAbsoluteSource, $root . '/output-parent/windows-absolute-source');
    throw new RuntimeException('Windows absolute source paths must be rejected.');
} catch (InvalidArgumentException $exception) {
    $assert(str_contains($exception->getMessage(), 'Invalid relative'), 'Windows absolute source paths should be rejected as non-relative.');
}

$duplicate = $project;
$duplicate['components'][] = $duplicate['components'][0];
try {
    BladeProjectGenerator::generate($duplicate, $root . '/output-parent/duplicate');
    throw new RuntimeException('Duplicate node types must be rejected.');
} catch (InvalidArgumentException $exception) {
    $assert(str_contains($exception->getMessage(), 'Duplicate'), 'Duplicate error should explain the conflict.');
}

$traversal = $project;
$traversal['components'][0]['source'] = '../outside.blade.php';
try {
    BladeProjectGenerator::generate($traversal, $root . '/output-parent/traversal');
    throw new RuntimeException('Source path traversal must be rejected.');
} catch (InvalidArgumentException $exception) {
    $assert(str_contains($exception->getMessage(), 'within'), 'Traversal error should explain the project boundary.');
}

$iterator = new RecursiveIteratorIterator(
    new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS),
    RecursiveIteratorIterator::CHILD_FIRST,
);
foreach ($iterator as $item) {
    $item->isDir() ? rmdir($item->getPathname()) : unlink($item->getPathname());
}
rmdir($root);

echo "Blade generator tests passed.\n";
