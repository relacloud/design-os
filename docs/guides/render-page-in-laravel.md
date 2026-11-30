# Render a PageDocument in Laravel with Blade

DesignOS has a native PHP/Blade rendering path for Laravel applications. The compiler and renderer have separate jobs: the compiler produces Blade component templates and registry artifacts, while the PHP renderer combines those views with a `PageDocument` at request time. The Laravel app remains responsible for routing, page selection, storage, validation policy, and deployment.

This guide follows the repository’s native `renderer-blade` implementation and the current Laravel example. The example currently locks the separately released `designos/renderer-blade` package at `v0.3.0`; its call signature differs from the current source under `packages/renderer-blade`. The version-specific example below is labeled so the two APIs are not accidentally mixed.

## Keep the inputs separate

A Laravel integration brings together three distinct inputs:

- **Generated component views and metadata:** `.blade.php` files, `components.json`, and `registry.json` produced by a Blade-target component compile.
- **A `PageDocument`:** the content and component tree for the selected page.
- **A versioned `DesignDocument`:** site-level tokens, passed independently from page content.

The host application chooses how to load and validate those documents and how to map routes to pages. Neither the Blade compiler nor the renderer provides application persistence or publishing. For the document contract, see [Page documents](../concepts/page-documents.md).

## Install the renderer and place compiler output

The Laravel example uses PHP 8.3+, Laravel 13, and `designos/renderer-blade` `^0.3.0`. In a compatible Laravel app, add the renderer through Composer:

```sh
composer require designos/renderer-blade:^0.3
```

The package declares its Laravel service provider for Composer package discovery. By default, the provider registers the `designos` view namespace and points generated views to `resources/views/vendor/designos`. The namespace can be changed with the host’s `designos.view_namespace` configuration value.

Compile the component project for the Blade target in the authoring/build environment, not from a Laravel request. In the current Tailwind example workspace, the command is:

```sh
pnpm --filter tailwind-designos compile:blade
```

That example writes to `packages/tailwind-kit/dist/designos/blade/`. Copy the complete output into the Laravel app’s `resources/views/vendor/designos/` directory, preserving the directory structure. At minimum, the renderer’s generated registry loader expects `components.json` and `registry.json` alongside the generated component views. If the project emits CSS, include it in the host’s normal asset pipeline as well; Blade rendering does not run the component compiler, Tailwind, or Vite.

The current Laravel example keeps its site-specific paths and view namespace in `config/designos.php`:

```php
<?php

return [
    'design_path' => resource_path('data/northstar-design.json'),
    'pages_path' => resource_path('data/northstar-pages.json'),
    'view_namespace' => 'designos',
];
```

The `view_namespace` setting is used by the renderer package. The page and design paths above are example-app configuration consumed by its own repository class, not renderer settings.

## Load the page and render it

The Laravel app should select a page for the request, load its `PageDocument` and the corresponding `DesignDocument` independently, then load the generated component map and manifest registry. The current repository source exposes this call shape:

```php
$generated = $componentRegistry->load();

$html = $renderer->render(
    $pageDocument,
    $designDocument,
    $generated['components'],
    [
        'registry' => $generated['registry'],
        'context' => ['currentPage' => $currentPage],
    ],
);
```

`GeneratedComponentRegistry::load()` reads `components.json` and `registry.json` from the configured generated-view root. The component map connects stable page-node types to Blade view names; it is build-time/host configuration, not a reason to construct a view path from untrusted JSON.

The example app’s locked `v0.3.0` release uses an earlier `render($pageDocument, $components, $options)` signature. Its controller passes the design document through host context and uses the generated registry like this:

```php
$generated = $componentRegistry->load();

$html = $renderer->render(
    $pageDocument,
    $generated['components'],
    [
        'registry' => $generated['registry'],
        'context' => [
            'site' => $site,
            'design' => $designDocument,
            'currentPage' => $currentPage,
        ],
    ],
);
```

Use the signature that matches the renderer version installed in your app; do not combine the four-argument repository-source call with the earlier released API. In either form, the host owns page lookup and supplies a trusted type-to-view map.

The repository-source renderer passes `node`, `design`, `id`, `type`, `props`, rendered `children`, rendered `slots`, `parentId`, `slotName`, and supplied host context to a mapped view. The `v0.3.0` example instead makes the design document available through its explicitly supplied context. A surrounding site view can emit the renderer’s trusted HTML and project theme tokens separately:

```php
return view('site', [
    'design' => $designDocument,
    'themeCss' => DesignThemeCssVariables::fromDesign($designDocument),
    'pageHtml' => new HtmlString($html),
]);
```

The example layout emits `$pageHtml` as HTML from the renderer and applies `$themeCss` as an inline style value. The renderer does not own the site shell or decide how the host serves its CSS.

## Escape values in Blade views

Component templates should use Blade’s escaped output for page props:

```blade
<h1>{{ $props['title'] ?? '' }}</h1>

@foreach ($children as $child)
    {!! $child !!}
@endforeach
```

Only emit rendered child or slot strings as raw HTML when they came from the renderer and its trusted, host-owned component map. Never derive a Blade view name directly from a serialized node type. If a type is not mapped, the renderer currently falls back to its rendered descendants; a successful response therefore does not prove every page type had a component view.

## Validate at the host boundary

The PHP renderer checks key page/node shapes and enforces depth and node-count limits, but it is not a substitute for complete schema or manifest-aware validation. Validate imported or authored documents according to the host’s trust boundary and the component registry before relying on them. Keep site routing, durable storage, access control, and publishing in the Laravel application.

For a complete working example—including the route, page selection, separate page/design files, generated views, and tests—see the [Laravel Tailwind example](https://github.com/relacloud/designos-tailwind-example/tree/main/apps/laravel-tailwind-example). Its test suite can be run from that app directory with `php artisan test`.

## Further reading

- [Rendering pages](../concepts/rendering.md)
- [Build, compile, and render a component kit](build-compile-render.md)
- [Author and validate a PageDocument](author-page-document.md)
- [Blade renderer API](../../packages/renderer-blade/README.md)
- [Blade compiler overview](../../packages/compiler-blade/README.md)
- [Raise an issue or suggest an improvement](https://github.com/relacloud/design-os/issues)
