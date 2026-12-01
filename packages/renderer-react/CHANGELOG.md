# @designos/renderer-react

## 1.0.1

### Patch Changes

- e6bfb40: Publish the MIT license metadata and release documentation corrections for every public DesignOS package.
- Updated dependencies [e6bfb40]
  - @designos/core@0.2.1
  - @designos/renderer-core@1.0.1

## 1.0.0

### Major Changes

- 7b54959: Remove the deprecated renderer overloads that accepted a page without an explicit `DesignDocument`. Pass the design document as the second argument.
- 531e67c: Require a versioned `DesignDocument` as a separate renderer input alongside the page document, and expose it to rendered components without combining it with page content.

### Minor Changes

- b3efe2c: Add a target-neutral `DesignRuntime` for resolving grouped design tokens with explicit fallbacks. Target renderers can use it to apply design values without making consumer applications interpret `DesignDocument` themselves.

### Patch Changes

- Updated dependencies [b3efe2c]
- Updated dependencies [7b54959]
- Updated dependencies [cde5504]
  - @designos/renderer-core@1.0.0
