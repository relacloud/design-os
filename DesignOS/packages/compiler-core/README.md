# DesignOS compiler core

DesignOS keeps its own target-neutral `ComponentIR` and adapts it to the Mitosis compiler IR before invoking the upstream Mitosis generators. This gives DesignOS stable contracts and diagnostics while reusing the full framework-specific generation pipeline instead of maintaining simplified template emitters.

## Supported targets

The registry exposes all Mitosis public generators: `alpine`, `angular`, `builder`, `customElement`, `html`, `liquid`, `lit`, `marko`, `mitosis`, `preact`, `qwik`, `react`, `reactNative`, `rsc`, `solid`, `stencil`, `svelte`, `swift`, `taro`, `template`, `vue`, and the `webcomponent` alias. Angular compiler mode, style strategy, formatting, and other generator-specific settings can be passed through `targetOptions`.

## Usage

```ts
import { compileComponent, createMitosisCompiler } from "@designos/compiler-core";

const output = await compileComponent(componentIR, createMitosisCompiler(), {
  target: "react",
  targetOptions: { typescript: true, prettier: false },
});

for (const file of output.files) {
  console.log(file.path, file.contents);
}
```

`componentIRToMitosis` is exported for integrations that need the intermediate representation. The DesignOS IR adapter preserves imports, prop defaults, state initializers, expressions, events, spreads, slots, conditionals, loops, fragments, and nested components. Framework-specific syntax and transformation behavior are handled by the selected Mitosis target generator.
