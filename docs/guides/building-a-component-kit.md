# Build a DesignOS component kit

This guide shows how to package framework-neutral components for DesignOS. The kit is the source package; React, Vue, Blade, and other framework outputs are generated later by the compiler.

For the complete contract and validation rules, see the [component-kit specification](../specifications/component-kits.md). For a complete version-two example, see [`docs/specifications/examples/component-kit-v2`](../specifications/examples/component-kit-v2/).

## 1. Create the package

Create a normal package with the kit files at its root:

```text
my-designos-kit/
├── package.json
├── designos.kit.json
├── designos.design.json
├── designos.project.json
└── src/
    └── components/
        ├── Hero.lite.tsx
        └── Hero.designos.json
```

Install the compiler CLI as a development dependency:

```bash
npm init -y
npm install --save-dev @designos/compiler-cli
```

Use a public package name and keep the package and kit versions synchronized:

```json
{
  "name": "@acme/designos-marketing-kit",
  "version": "1.0.0",
  "license": "MIT",
  "files": [
    "designos.kit.json",
    "designos.design.json",
    "designos.project.json",
    "src"
  ],
  "publishConfig": {
    "access": "public"
  }
}
```

## 2. Author the framework-neutral component

Create one canonical `.lite.tsx` source for each component. Do not maintain separate React, Vue, or Blade sources as the kit's source of truth.

```tsx
interface HeroProps {
  title: string;
  description?: string;
}

export default function Hero(props: HeroProps) {
  return (
    <section>
      <h1>{props.title}</h1>
      {props.description ? <p>{props.description}</p> : null}
    </section>
  );
}
```

The compiler translates this neutral source into the selected target framework. Generated files are outputs and should not be edited as canonical source.

## 3. Add the component manifest

The manifest defines the component's stable type, display information, editable fields, defaults, and slots.

```json
{
  "type": "hero",
  "displayName": "Hero",
  "category": "Marketing",
  "fields": [
    {
      "name": "title",
      "label": "Title",
      "type": "text",
      "required": true,
      "defaultValue": "Build something great"
    },
    {
      "name": "description",
      "label": "Description",
      "type": "textarea",
      "defaultValue": "A concise value proposition."
    }
  ],
  "slots": [
    {
      "name": "content",
      "label": "Content"
    }
  ],
  "capabilities": {
    "canHaveChildren": true
  }
}
```

The `type` is a public identifier used by page documents. Keep it stable. Do not derive it from a filename or rename it for a target framework.

## 4. Create the compiler project

`designos.project.json` tells the compiler which neutral sources, manifests, styles, and assets belong to the kit.

```json
{
  "schemaVersion": "2",
  "components": [
    {
      "source": "src/components/Hero.lite.tsx",
      "exportName": "Hero",
      "manifest": "src/components/Hero.designos.json"
    }
  ]
}
```

Declare every required stylesheet and asset in this file. Do not rely on incidental files being discovered by the compiler.

## 5. Create the version-two kit manifest

`designos.kit.json` describes the package and inventories its components.

```json
{
  "$schema": "https://raw.githubusercontent.com/relacloud/design-os/main/schemas/designos.kit.schema.v2.json",
  "schemaVersion": "2",
  "id": "@acme/designos-marketing-kit",
  "name": "Acme Marketing Kit",
  "version": "1.0.0",
  "description": "Framework-neutral marketing components for DesignOS.",
  "license": "MIT",
  "compilerProject": "designos.project.json",
  "designos": {
    "kit": "^2.0.0",
    "core": "^0.2.0",
    "compiler": "^0.3.0"
  },
  "components": [
    {
      "type": "hero",
      "source": "src/components/Hero.lite.tsx",
      "exportName": "Hero",
      "manifest": "src/components/Hero.designos.json"
    }
  ],
  "design": {
    "manifest": "designos.design.json"
  }
}
```

The `id` and `version` must match `package.json`. Every component must have one stable `type`, one source, one export name, and one manifest. Paths must stay inside the package.

## 6. Add design tokens and presets

Version-two kits own their design tokens and presets in `designos.design.json`. The host application owns saved design documents; the kit owns the token definitions, defaults, options, and presets.

```json
{
  "$schema": "https://raw.githubusercontent.com/relacloud/design-os/main/schemas/designos.design.schema.json",
  "schemaVersion": "1",
  "name": "Acme Marketing Design",
  "tokens": [
    {
      "id": "accent",
      "label": "Accent",
      "type": "color",
      "default": "#5b8def",
      "cssVariable": "--color-accent"
    }
  ],
  "presets": [
    {
      "id": "default",
      "name": "Default",
      "values": {
        "accent": "#5b8def"
      }
    }
  ]
}
```

Every preset must provide valid values for every declared token. Use stable token IDs and CSS-variable names.

## 7. Validate the kit

Run validation from the kit package root:

```bash
npx designos kit validate --root .
```

Validation checks the package metadata, version-two kit manifest, component inventory, referenced files, component manifests, design manifest, tokens, presets, and safe paths. Validation is read-only; it does not compile or publish the package.

Fix validation errors before compiling. A successful schema check alone is not enough if the referenced files, identities, or compatibility declarations do not agree.

## 8. Compile a target

Compile from the kit package root and choose a target supported by the compiler:

```bash
npx designos compile \
  --target react \
  --project-root . \
  --config designos.project.json
```

Replace `react` with another supported target such as `vue`, `svelte`, or `blade`. Generated files are written to the compiler's output directory, normally under `dist/designos/<target>`.

Compilation produces target-specific components, manifests, and declared assets. It does not compile page documents, save pages, publish designs, or deploy an application.

## 9. Use the generated output in an application

Copy or otherwise make the generated target output available to the consuming application. The application installs the matching DesignOS renderer and supplies:

- The generated component map and registry.
- A `PageDocument` containing stable component types and props.
- A `DesignDocument` containing the selected design values.

The application owns routing, persistence, authentication, revisions, publishing, and deployment. The component kit and compiler do not own those responsibilities.

## 10. Package and publish

Before publishing, check that the package contains the manifests and canonical source paths declared by `designos.kit.json`:

```bash
npm pack --dry-run
```

Then publish through the package owner's normal release process. Use SemVer: patch for metadata or documentation changes, minor for additive components, and major for breaking component identity, field, slot, or rendering changes.

## Further reading

- [Component-kit specification](../specifications/component-kits.md)
- [Build, compile, and render a component kit](build-compile-render.md)
- [Compilation concepts](../concepts/compilation.md)
- [Rendering concepts](../concepts/rendering.md)
