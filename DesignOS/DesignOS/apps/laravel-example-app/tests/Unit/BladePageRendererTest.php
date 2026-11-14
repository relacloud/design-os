<?php

declare(strict_types=1);

namespace Tests\Unit;

use DesignOS\RendererBlade\BladePageRenderer;
use InvalidArgumentException;
use Tests\TestCase;

final class BladePageRendererTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->app['view']->getFinder()->addLocation(base_path('tests/Fixtures/views'));
    }

    public function test_legacy_children_are_projected_into_a_single_declared_named_slot(): void
    {
        $child = ['id' => 'copy', 'type' => 'Text', 'props' => ['label' => '<Ada & Co>'], 'children' => []];
        $document = [
            'version' => '1.1.0',
            'meta' => [],
            'root' => ['id' => 'shell', 'type' => 'Shell', 'props' => [], 'children' => [$child]],
        ];
        $original = $document;

        $html = app(BladePageRenderer::class)->render(
            $document,
            ['Shell' => 'fixture.parent', 'Text' => 'fixture.text'],
            ['registry' => [
                'Shell' => [
                    'slots' => [['name' => 'body', 'label' => 'Body']],
                    'capabilities' => ['canHaveChildren' => false],
                ],
            ]],
        );

        $this->assertStringContainsString('data-parent="shell" data-slot="body"', $html);
        $this->assertStringContainsString('&lt;Ada &amp; Co&gt;', $html);
        $this->assertSame($original, $document, 'Rendering must not mutate the authored document.');
    }

    public function test_explicit_named_slots_and_default_children_are_both_preserved(): void
    {
        $document = [
            'version' => '1.1.0',
            'meta' => [],
            'root' => [
                'id' => 'shell',
                'type' => 'Shell',
                'props' => [],
                'children' => [['id' => 'default', 'type' => 'Text', 'props' => ['label' => 'Default'], 'children' => []]],
                'slots' => ['body' => [['id' => 'named', 'type' => 'Text', 'props' => ['label' => 'Named'], 'children' => []]]],
            ],
        ];

        $html = app(BladePageRenderer::class)->render(
            $document,
            ['Shell' => 'fixture.parent', 'Text' => 'fixture.text'],
            ['registry' => [
                'Shell' => [
                    'slots' => [['name' => 'body', 'label' => 'Body']],
                    'capabilities' => ['canHaveChildren' => true],
                ],
            ]],
        );

        $this->assertStringContainsString('data-parent="shell" data-slot=""', $html);
        $this->assertStringContainsString('data-parent="shell" data-slot="body"', $html);
        $this->assertLessThan(strpos($html, 'Named'), strpos($html, 'Default'));
    }

    public function test_unknown_types_fall_back_to_rendered_children_without_becoming_view_paths(): void
    {
        $document = [
            'version' => '1.1.0',
            'meta' => [],
            'root' => [
                'id' => 'foreign',
                'type' => '../../welcome',
                'props' => [],
                'children' => [['id' => 'copy', 'type' => 'Text', 'props' => ['label' => 'Still visible'], 'children' => []]],
            ],
        ];

        $html = app(BladePageRenderer::class)->render($document, ['Text' => 'fixture.text']);

        $this->assertStringContainsString('Still visible', $html);
        $this->assertStringNotContainsString('Laravel', $html);
    }

    public function test_malformed_page_documents_are_rejected(): void
    {
        $this->expectException(InvalidArgumentException::class);
        app(BladePageRenderer::class)->render(['root' => []], []);
    }
}
