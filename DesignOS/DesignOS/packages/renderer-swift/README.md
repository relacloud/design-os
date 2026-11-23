# @designos/renderer-swift

A runtime-tree adapter for the DesignOS compiler target `swift` (classified as `runtime` in compiler metadata). The compiler bridge currently smoke-tests generation but explicitly marks target semantic parity unverified; this package does not claim parity with generated Swift output or a particular Swift UI framework.

## Host runtime tree

`createSwiftRenderer(componentMap, options?)` accepts a `PageDocument` and returns a recursive `SwiftRuntimeNode` description. Map each DesignOS component type to an opaque host-owned component identity. A successful node has `kind: "swift-component"`; an unmapped node becomes an explicit `missing-component` placeholder by default, or throws `SwiftMissingComponentError` when `missingComponent: "error"` is selected. Both forms retain props, default children, named slots, and parent/slot location. `createSwiftRuntimeTree` is an alias emphasizing that the result is a description tree, not a mounted view.

The host is responsible for turning the tree into Swift/SwiftUI views, defining how default children and named slots are consumed, and handling runtime-specific props/actions. The TypeScript package has no Swift compiler/runtime dependency and performs no native mounting. It delegates recursion and the compatibility projection of legacy children into a sole declared slot to `@designos/renderer-core`; traversal does not mutate the PageDocument.

No external Swift runtime tree schema is specified by this package or inferred from Mitosis output. `SwiftRuntimeNode` is a documented DesignOS host-integration contract only; it is not asserted to be SwiftUI, a serialized artifact, or interoperable with third-party Swift renderer schemas.
