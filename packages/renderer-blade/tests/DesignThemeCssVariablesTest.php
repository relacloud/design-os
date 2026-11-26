<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/DesignThemeCssVariables.php';

use DesignOS\RendererBlade\DesignThemeCssVariables;

function assertContainsValue(string $needle, string $haystack): void
{
    if (!str_contains($haystack, $needle)) {
        throw new RuntimeException("Expected output to contain {$needle}");
    }
}

function assertNotContainsValue(string $needle, string $haystack): void
{
    if (str_contains($haystack, $needle)) {
        throw new RuntimeException("Expected output not to contain {$needle}");
    }
}

$design = [
    'schemaVersion' => '1',
    'siteId' => 'example',
    'tokens' => [
        'colors' => ['accent' => '#abc', 'bg0' => '#123456', 'text0' => 'javascript:alert(1)'],
        'fonts' => ['fontSans' => 'Inter; color:red', 'fontDisplay' => "Display\"; --unsafe: yes", 'fontMono' => 'Mono'],
        'radii' => ['radius' => 10, 'radiusLg' => 4],
    ],
];
$output = DesignThemeCssVariables::fromDesign($design);
assertContainsValue('--color-bg-0:#123456', $output);
assertContainsValue('--color-green:#abc', $output);
assertContainsValue('--color-accent-rgb:170, 187, 204', $output);
assertContainsValue('--color-green-glow:rgba(170, 187, 204, 0.12)', $output);
assertContainsValue('--color-text-0:#fafafa', $output);
assertContainsValue('--font-sans:"Inter colorred", ui-sans-serif, system-ui, sans-serif', $output);
assertContainsValue('--font-display:"Display --unsafe yes", ui-sans-serif, system-ui, sans-serif', $output);
assertContainsValue('--radius-md:10px', $output);
assertContainsValue('--radius-lg:10px', $output);
assertContainsValue('--radius-xl:15px', $output);
assertContainsValue('--radius-2xl:20px', $output);
assertNotContainsValue('<', $output);
assertNotContainsValue('; --', $output);

$defaults = DesignThemeCssVariables::fromTokens([]);
assertContainsValue('--color-green:#22c55e', $defaults);
assertContainsValue('--font-mono:"JetBrains Mono", ui-monospace, monospace', $defaults);
assertContainsValue('--radius-md:8px', $defaults);

$clamped = DesignThemeCssVariables::fromTokens([
    'colors' => ['accent' => '#12ab34ff'],
    'radii' => ['radius' => -10, 'radiusLg' => 100],
]);
assertContainsValue('--color-green:#22c55e', $clamped);
assertContainsValue('--radius-md:0px', $clamped);
assertContainsValue('--radius-lg:64px', $clamped);

try {
    DesignThemeCssVariables::fromDesign(['schemaVersion' => '2', 'siteId' => 'example', 'tokens' => []]);
    throw new RuntimeException('Expected invalid schema to throw.');
} catch (\InvalidArgumentException) {
}

fwrite(STDOUT, "DesignThemeCssVariables tests passed\n");
