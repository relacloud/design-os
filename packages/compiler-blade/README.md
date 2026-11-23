# DesignOS Blade generator

`designos/compiler-blade` is a native PHP generator for Laravel Blade components. It does not translate `.lite.tsx` or pretend that Mitosis output is Blade. A Laravel target authors `.blade.php` sources, then the generator packages them into namespaced views and emits a type-to-view component registry plus renderer manifest metadata.

## Project config

```json
{
  "version": 1,
  "namespace": "designos",
  "components": [
    {
      "type": "hero",
      "source": "src/blocks/blade/hero.blade.php",
      "view": "blocks.hero",
      "manifest": "src/blocks/hero/Hero.designos.json"
    }
  ]
}
```

All source and manifest paths resolve relative to the project config and must remain inside that project. Component types and Laravel view names must be unique. The view namespace must be a simple Laravel namespace identifier. Absolute config and output paths support native platform paths as well as Windows drive-letter and UNC forms; component source and manifest entries must remain project-relative. The generator copies inputs to `<output>/blocks/...`, writes `components.json` (node type to `designos::blocks.*`), and writes `registry.json` (the original DesignOS manifests used for slot/capability resolution). Output defaults to the sibling Laravel example app’s `resources/views/vendor/<namespace>` directory; use `--out` to select another path. A generated output carries an ownership marker; an existing unmarked directory is never deleted or replaced.

## Run

```sh
cd apps/laravel-example-app
composer install
pnpm run compile:blade
```

`pnpm run build` invokes the same generation step before Vite. The Laravel view namespace provider loads the generated directory. The host reads `components.json` and `registry.json`, then passes them to `BladePageRenderer` with a neutral PageDocument. Laravel templates use Laravel/Blade rendering semantics; escaped props and trusted child HTML remain the component author’s responsibility.

A Blade project can add, replace, or specialize templates without changing the shared PageDocument schema, editor, or React/Vue compiler targets.
