<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Support\SiteRepository;
use App\Support\GeneratedComponentRegistry;
use App\Support\ThemeCssVariables;
use DesignOS\RendererBlade\BladePageRenderer;
use Illuminate\Contracts\View\View;
use Illuminate\Support\HtmlString;

final class SiteController
{
    public function __construct(
        private readonly SiteRepository $sites,
        private readonly GeneratedComponentRegistry $componentRegistry,
        private readonly BladePageRenderer $renderer,
    ) {
    }

    public function __invoke(?string $path = null): View
    {
        $site = $this->sites->load();
        $requestedPath = $path === null || trim($path, '/') === ''
            ? '/'
            : '/' . trim($path, '/');

        $currentPage = null;
        foreach ($site['pages'] as $page) {
            $pagePath = '/' . trim((string) $page['path'], '/');
            if ($pagePath === '//' || trim((string) $page['path'], '/') === '') {
                $pagePath = '/';
            }
            if ($pagePath === $requestedPath) {
                $currentPage = $page;
                break;
            }
        }

        abort_if($currentPage === null, 404);

        $document = $currentPage['document'];
        $registry = $this->componentRegistry->load();
        $pageHtml = $this->renderer->render(
            $document,
            $registry['components'],
            [
                'registry' => $registry['registry'],
                'context' => [
                    'site' => $site,
                    'currentPage' => $currentPage,
                ],
            ],
        );

        return view('site', [
            'site' => $site,
            'currentPage' => $currentPage,
            'pageTitle' => $document['meta']['title'] ?? ($currentPage['name'] . ' — ' . $site['name']),
            'themeCss' => ThemeCssVariables::fromArray(is_array($site['theme'] ?? null) ? $site['theme'] : []),
            'pageHtml' => new HtmlString($pageHtml),
        ]);
    }
}
