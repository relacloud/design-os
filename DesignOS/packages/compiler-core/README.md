# DesignOS compiler core

DesignOS keeps its own target-neutral `ComponentIR` and adapts it to the Mitosis compiler IR before invoking the upstream Mitosis generators. This gives DesignOS stable contracts and diagnostics while reusing the full framework-specific generation pipeline instead of maintaining simplified template emitters.

## Registered targets (semantic support unverified)

The registry exposes all Mitosis public generators: `alpine`, `angular`, `builder`, `customElement`, `html`, `liquid`, `lit`, `marko`, `mitosis`, `preact`, `qwik`, `react`, `reactNative`, `rsc`, `solid`, `stencil`, `svelte`, `swift`, `taro`, `template`, `vue`, and the `webcomponent` alias. Angular compiler mode, style strategy, formatting, and other generator-specific settings can be passed through `targetOptions`.

Registration means that a target can be invoked; it does **not** mean semantic parity has been established. `mitosisTargetCapabilities` reports each target as `generation: "smoke-tested"`, `semanticParity: "unverified"`, `sourceMaps: "unverified"`, and `diagnostics: "partial"`. Every generated result includes `MITOSIS_TARGET_SEMANTICS_UNVERIFIED`; known dropped types also receive prop/state-specific warnings. The all-target test verifies nonempty, repeatable output and these warnings, not feature behavior. Do not treat target names or generated files as a tested feature-support matrix.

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

`componentIRToMitosis` is exported for integrations that need the intermediate representation. The adapter maps imports, prop defaults, state initializers, expressions, events, spreads, slots, conditionals, loops, fragments, and nested components into Mitosis-shaped data. This describes the IR conversion only—not proof that every target preserves each feature in emitted code. The bridge reports `MITOSIS_PROP_TYPE_NOT_PRESERVED` and `MITOSIS_STATE_TYPE_NOT_PRESERVED` when its current conversion drops those annotations. Other target-specific semantic gaps remain under audit; the framework-neutral DesignOS model remains canonical.
