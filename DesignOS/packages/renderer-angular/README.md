# @designos/renderer-angular

A runtime renderer adapter for the `angular` target. This package converts a canonical, framework-neutral `PageDocument` into a deterministic, nested `AngularRuntimeNode` tree. It does **not** generate Angular templates, components, or compiler artifacts.

```ts
import { createAngularRenderer } from "@designos/renderer-angular";

const render = createAngularRenderer({
  Hero: HeroComponent, // normally an Angular component Type supplied by the host
  Copy: CopyComponent,
});
const tree = render(pageDocument);
```

The host application is responsible for interpreting this tree and instantiating Angular components/views. `inputs` carry PageNode props; `children` contain default children; `slots` retain named composition regions as separate arrays. `component`, `componentType`, node ID, and parent/slot location are preserved to support host view creation. The renderer uses `@designos/renderer-core` for traversal and for its documented legacy projection behavior: where registry metadata declares exactly one slot on a non-child-capable component, legacy `children` become that slot unless it was explicitly provided.

A missing component mapping produces a `kind: "missing-component"` node by default, retaining props, children, and slots for host fallback/error UI. Set `missingComponent: "error"` to throw `AngularMissingComponentError` instead. Component references are host-injected (`unknown` by design), so Angular is neither a dependency nor loaded at runtime.

This tree is a DesignOS host-integration contract, **not** a claimed Angular-native serialization schema. In particular, Angular version-specific APIs, input transformation/binding rules, projection/template syntax, change detection, and runtime component instantiation are intentionally unspecified and must be implemented by the integrating host. No semantic parity with another renderer is claimed beyond this package's tests.
