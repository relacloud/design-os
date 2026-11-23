# DesignOS Laravel Blade example

This is a dedicated Laravel 13 server-rendered runtime for the same three-page Northstar site bundled with the OpenPage authoring app. It consumes canonical `PageDocument` JSON and a generated DesignOS component registry, without embedding React or Vue in its runtime.

Laravel 13 requires PHP 8.3 or newer. Install PHP, Composer, and Node.js first; Laravel’s official [release notes](https://laravel.com/framework/docs/releases) and [installation guide](https://laravel.com/framework/docs/installation) describe the supported environment.

## Run locally

From the monorepo root, install the JavaScript workspace dependencies and the Laravel Composer dependencies:

```sh
pnpm install
cp apps/laravel-example-app/.env.example apps/laravel-example-app/.env
composer install --working-dir=apps/laravel-example-app
```

The site bundle is checked in at `resources/data/northstar-site.json`. To refresh it from the canonical OpenPage source after editing that site, run:

```sh
node apps/laravel-example-app/scripts/sync-site.mjs
```

Build the stylesheet, then start Laravel:

```sh
pnpm --filter laravel-example-app build
cd apps/laravel-example-app
php artisan key:generate
php artisan serve
```

Open `http://127.0.0.1:8000/`, `/features`, or `/pricing`. The app uses the bundled JSON file and does not require a database. Run its test suite with `php artisan test` from this directory.

The build invokes `@designos/compiler-blade` first. That generator packages the app’s native Blade sources into Laravel’s `designos::blocks.*` view namespace and writes `components.json` plus `registry.json` beside the generated views. `SiteController` loads the JSON page document and both generated registry artifacts, then passes them to `BladePageRenderer`. The mappings come from the trusted generated registry—not from page JSON.

## Architecture and boundaries

`packages/compiler-blade` generates Laravel-native `.blade.php` components and a registry; it does not translate `.lite.tsx` through Mitosis. `packages/renderer-blade` traverses a decoded DesignOS `PageDocument` using that registry. Each view receives the node, props, rendered default children, rendered named slots, parent ID, and slot name. It resolves legacy `children` into a single declared slot using the same rule as `packages/renderer-core` when the manifest says the component cannot have children.

The Laravel app owns site routing, its bundled site JSON, theme-to-CSS-variable conversion, and its Blade block templates. Theme values are validated before they become CSS. Blade templates print JSON text with normal escaped `{{ }}` output; only HTML returned by mapped, host-owned child templates is emitted as raw markup. The sample FAQ uses native `<details>` elements, and testimonials render as static cards because Blade does not inherit React state.

The OpenPage app remains the authoring UI. The React and Vue examples remain independent client runtimes. This Laravel integration does not change the shared editor, compiler pipeline, or React/Vue renderer APIs, and it does not add database persistence.
