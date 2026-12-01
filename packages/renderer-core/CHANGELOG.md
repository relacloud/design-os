# @designos/renderer-core

## 1.0.1

### Patch Changes

- e6bfb40: Publish the MIT license metadata and release documentation corrections for every public DesignOS package.
- Updated dependencies [e6bfb40]
  - @designos/core@0.2.1

## 1.0.0

### Major Changes

- 7b54959: Remove the deprecated renderer overloads that accepted a page without an explicit `DesignDocument`. Pass the design document as the second argument.
- cde5504: Require renderer traversal callers to provide a versioned `DesignDocument` separately from the `PageDocument`.

### Minor Changes

- b3efe2c: Add a target-neutral `DesignRuntime` for resolving grouped design tokens with explicit fallbacks. Target renderers can use it to apply design values without making consumer applications interpret `DesignDocument` themselves.
