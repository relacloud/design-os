# DesignOS Monorepo Architecture Review

**Review scope:** repository source, architecture specifications, compiler/source contract, target audit, pending work plan, package boundaries, and key implementation paths.

**Repository reviewed:** `DesignOS` monorepo from the supplied archive.

**Review conclusion:** DesignOS has a sound architecture-first foundation. Its strongest decision is maintaining a strict boundary between neutral authored page data and build-time component implementation. The largest risks are not fundamental layering failures; they are incomplete semantic evidence, duplicated/partially reconciled contracts, and a few core invariants that are documented but not fully enforced.

## 1. Executive assessment

DesignOS is organized around two deliberately separate lifecycles:

```text
Component source / ComponentIR + manifest
              -> compiler -> target modules/assets/registries

Manifest registry + neutral PageDocument
              -> editor -> persisted/published PageDocument
              -> renderer + host component map -> UI/artifact
```

This separation is implemented in the code:

- `@designos/core` owns `PageDocument`, `PageNode`, manifests, registry, migrations, validation, and tree operations.
- `@designos/editor` edits neutral page data and accepts host-provided React components; it does not invoke the compiler while editing or publishing.
- `@designos/compiler-core` owns the compiler-facing `ComponentIR`, target registry, Mitosis bridge, diagnostics, and project compilation.
- `@designos/compiler-cli` loads version 1 IR projects or version 2 `.lite.tsx` source projects, writes generated output, and copies declared assets.
- `@designos/renderer-core` traverses neutral page data and resolves composition; target renderers adapt that traversal to React, Vue, DOM, host trees, or DesignOS-owned artifacts.
- `PagePublisher` is correctly a host seam, not a built-in persistence or SaaS subsystem.

Overall architecture rating: **strong conceptual design, medium implementation maturity**. The monorepo is suitable for a controlled React-first MVP and for continued compiler experimentation. It is not yet appropriate to make broad claims of cross-framework behavioral parity or turnkey production publishing.

## 2. What is architecturally strong

### 2.1 Neutral page data is correctly separated from component implementation

`PageNode` contains only `id`, `type`, JSON-like `props`, generic `children`, and named `slots`. It does not contain JSX, framework objects, source paths, compiler targets, or generated module paths. This is the right persistence boundary for a visual builder.

The source contract reinforces this: the page stores component identity and composition, while the component kit owns TSX, manifests, styles, assets, and dependencies. This prevents a page document from becoming a serialized compiler AST or a framework-specific runtime snapshot.

### 2.2 The compiler IR is separate from the page schema

`ComponentIR` models reusable component behavior: props, state, bindings, elements, conditions, loops, slots, imports, and styles. That is materially richer than `PageNode`, and the repository correctly avoids using compiler IR as the page schema.

The native Mitosis path is also a good architectural evolution. Version 2 source projects retain the parsed Mitosis component rather than forcing it through the narrower DesignOS IR. That avoids losing lifecycle, context, refs, subcomponents, and target blocks.

### 2.3 Renderer composition is cleanly factored

`renderer-core` performs neutral traversal and composition resolution, while adapters implement `renderNode`. This is a useful dependency direction: framework adapters do not need to know how to walk the page tree, and the core page model does not depend on React, Vue, DOM, or generated artifacts.

The slot model is particularly well designed for migration: explicit named slots are first-class, while legacy `children` can be projected into one unambiguous declared slot without mutating the authored document.

### 2.4 Host ownership boundaries are explicit

The repository is disciplined about responsibilities that should remain application-owned:

- durable persistence and authentication;
- tenant authorization;
- revision policy and deployment;
- component implementations, registries, and styling;
- framework-native mounting and runtime behavior for host-integration targets.

The `PagePublisher` contract carries a cloned page, stable `pageId`, and optional optimistic-concurrency revision. This is a good minimal seam and avoids coupling the editor to a database or deployment platform.

### 2.5 CLI path handling and artifact safety are unusually deliberate

The compiler CLI validates project-relative paths, rejects traversal and absolute paths, checks symlinks, restricts output to a dedicated subdirectory inside `dist`, detects generated-file collisions, and writes through temporary files followed by rename. This is a strong foundation for a build tool that handles user-declared assets.

### 2.6 The documentation generally avoids the most dangerous overclaim

The semantic audit repeatedly distinguishes:

- generation smoke tests;
- repeated-output determinism;
- bridge/IR mapping;
- renderer behavior;
- host-integration trees;
- artifact serialization;
- actual generated-target runtime semantics.

That distinction is technically important and is one of the repository's strongest governance choices.

## 3. Main architectural risks and gaps

### 3.1 Cross-target support is broad in registration but shallow in semantic evidence

The compiler registers 22 Mitosis targets, but `mitosisTargetCapabilities` marks all of them as `generation: smoke-tested`, `semanticParity: unverified`, `sourceMaps: unverified`, and `diagnostics: partial`. The audit is correct not to infer parity from package count or non-empty generated files.

This creates a product-positioning risk: a consumer may read "22 targets" as 22 production-ready runtime targets even though several are only host-integration trees or DesignOS-owned artifacts. The target categories are documented, but the public API still makes every target look similarly actionable.

**Recommendation:** expose capability metadata as a first-class, machine-readable support matrix with feature-level statuses. At minimum distinguish `generated-artifact`, `runtime-adapter`, `host-integration`, and `artifact-only` in the target definition itself, not just in prose.

### 3.2 Compiler output and renderer input are intentionally separate, but the integration seam is not yet proven

React and Vue have generated registry emitters, while most other targets do not. Renderers generally consume a host-supplied component map and do not load compiler output. This is a valid architecture, but the repository currently has limited end-to-end evidence connecting:

```text
CLI generated modules -> consuming framework build -> renderer component map -> PageDocument render
```

The audit explicitly calls this out. Without at least one full integration test per supported registry-emitting target, compiler success and renderer success remain parallel claims rather than one verified pipeline.

**Recommendation:** add a small number of documented end-to-end fixtures, beginning with React and Vue. Make the intended integration boundary explicit for targets where no generated registry is planned.

### 3.3 Manifest/source reconciliation is an exposed contract hole

The manifest supplies editor metadata, while Mitosis source supplies props, types, and defaults. The source contract states that field/slot reconciliation is still active work. This means a component can potentially compile with a valid-looking manifest even when source props, editor fields, defaults, or slots disagree.

That is a high-value boundary because the manifest drives page editing and the generated component drives runtime behavior. Silent mismatch can produce pages that the editor accepts but the component cannot correctly consume.

**Recommendation:** define explicit reconciliation rules:

- source prop missing from manifest: warning or error by policy;
- required manifest field missing in source: error;
- default mismatch: error or documented precedence;
- manifest slot absent from source: warning/error based on capability;
- source slot absent from manifest: warning and non-editable composition;
- type mismatch: diagnostic with source and manifest paths.

Add fixture tests for each case before expanding the kit authoring contract.

### 3.4 Core tree identity invariants are under-enforced

`PageNode.id` is structurally required and checked for non-empty values, but the reviewed validation path does not enforce uniqueness across the document. Tree operations and React rendering use IDs as stable identity and React keys. Duplicate IDs can therefore cause ambiguous selection, incorrect moves, unstable rendering, or recovery/persistence problems.

The recursive schema also validates shape but does not establish semantic invariants such as unique IDs, no node appearing in two locations, slot-name validity against a manifest, or absence of cycles in in-memory objects.

**Recommendation:** add a document-level identity pass that reports duplicate IDs with both paths. Consider validating that `children` and `slots` do not share the same node object when validating in-memory documents. Keep manifest-dependent checks in the registry-aware validator, but make the distinction explicit in public APIs.

### 3.5 Validation is split across multiple APIs without a single obvious contract

`validatePage` validates the generic document shape and node recursion. `validatePageAgainstRegistry` adds component existence, props, slots, and registry constraints. The editor correctly invokes both in restore/import flows, but consumers can easily call only `validatePage` and assume the result means the page is renderable.

**Recommendation:** document the two levels prominently or add a composed API such as `validatePageDocument(page, { registry })` that returns structural and registry issues with clear categories. Preserve the lower-level functions for callers that intentionally do not have a registry.

### 3.6 Runtime default semantics are duplicated across layers

Defaults exist in manifests, `ComponentIR`, Mitosis inputs/default props, and runtime/page-node creation. The compiler bridge contains target-specific default lowering for many targets. This is unavoidable to a degree, but it creates several possible sources of truth.

The current documentation correctly says that manifest/source reconciliation is open. Until precedence is defined, an editor-created node and a compiler-generated component may disagree about the effective default.

**Recommendation:** establish a single precedence rule and test it end to end. A reasonable policy is: manifest defaults define editor-created page data; source defaults define component-runtime fallback; mismatches are diagnostics rather than silent rewriting.

### 3.7 The IR bridge contains target-specific lowering logic that may become a second compiler architecture

The Mitosis bridge is the right reuse point, but `mitosis.ts` has accumulated substantial target-specific transformations for defaults, slots, conditional lowering, Swift conventions, Liquid restrictions, Qwik aliases, React Native fragments, and diagnostic detection. This is understandable while stabilizing the MVP, but it risks turning the bridge into a large target-specific compatibility layer that is difficult to test and reason about.

**Recommendation:** keep the bridge structural and move target lowering into named, independently tested target-normalization passes. Each pass should state its invariant and emitted diagnostic. Maintain a common conformance fixture so additions do not accidentally change unrelated targets.

### 3.8 Diagnostics are valuable but still incomplete and not yet policy-driven

The repository has useful warning codes, including target semantic uncertainty, type-loss warnings, event omission, and Swift slot limitations. However, the broad status remains partial, and the CLI currently prints warnings without a clearly documented fail-on-warning policy or target capability policy.

**Recommendation:** define diagnostic severity policy by target and build mode. For example, CI could fail on known-loss diagnostics for a requested strict target profile while development remains warning-only. Include source path, component type, feature, target, and suggested mitigation in diagnostics.

### 3.9 Documentation drift findings and remediation status

The original review found the following documentation issues:

- `docs/examples.md` used obsolete package names;
- `docs/compiler-architecture.md` mixed historical proposal language with implemented compiler details;
- the repository inventory differed from the plan's documented Markdown count;
- the root README notes that no root `LICENSE` file is present despite historical MIT wording.

The first three findings are now remediated by the repository documentation audit. The current inventory is 42 Markdown files including the new audit report (41 pre-existing files were audited), examples use current package names and workspace commands, and proposal sections are labeled as historical design context. The missing root license decision remains a release-readiness issue.

**Recommendation:** preserve the audit checks in CI and resolve the root license decision before release.

### 3.10 The editor preview contract is strong but has a deliberate React-first limitation

The editor uses host-supplied React components and an iframe preview, while source projects can compile React output. This is a sound MVP boundary. It should not, however, be described as a framework-neutral live preview: the first preview runtime is React, and the source contract accepts more Mitosis features than the React renderer/editor tests fully exercise.

**Recommendation:** label the preview explicitly as `react-preview` in public types or documentation and add a source-feature compatibility fixture for the editor's supported preview subset. Keep the full Mitosis authoring contract if desired, but make preview limitations visible.

## 4. Core design specification assessment

### PageDocument and PageNode

**Assessment: good.** The model is minimal, serializable, migratable, and suitable for editor operations. Named slots are stable keys rather than display labels, which is correct.

**Needed hardening:** unique IDs, explicit schema version policy, clearer JSON-compatible prop restrictions, and stronger distinction between structural validation and registry-aware validation.

### ComponentManifest

**Assessment: good editor-facing contract.** It contains stable component identity, fields, slots, capabilities, and defaults without embedding implementation details.

**Needed hardening:** explicit manifest versioning, reconciliation rules against source, and potentially a formal capability distinction between generic children and named-slot-only components.

### ComponentIR and source contract

**Assessment: directionally excellent.** Keeping `ComponentIR` and native Mitosis source separate is the correct response to expressiveness differences.

**Needed hardening:** formal version migration strategy for IR, source locations in diagnostics, import/module resolution rules, and explicit supported/unsupported feature metadata per target.

### Compiler target contract

**Assessment: useful but currently too uniform.** `CompilerTargetDefinition` supports generation, optional native Mitosis generation, and optional project registry emission. This accommodates the current ecosystem, but the contract does not express whether the output is executable framework code, a host tree, or an artifact.

**Needed hardening:** target kind, runtime/ABI contract, registry contract status, feature capability matrix, and strictness options.

### Renderer contract

**Assessment: strong.** `RendererAdapter<T>` and `renderPageDocument` are small and composable. The separation of shared traversal from target adapters is appropriate.

**Needed hardening:** formal behavior for missing components, error boundaries, action/resolver semantics across targets, and target-specific slot conformance tests.

### Publishing contract

**Assessment: appropriately narrow.** The host owns security, persistence, and deployment. Optimistic revision support is a useful minimum.

**Needed hardening:** specify retry/conflict behavior, whether the editor may publish stale content, and whether the publisher receives immutable/deep-frozen data or only a defensive clone. The current clone behavior should remain tested.

## 5. Verification status

The archive does not include installed dependencies or `node_modules`, so the following commands could not be executed in this review environment:

```text
pnpm build       -> failed before execution: turbo not found
pnpm typecheck   -> failed before execution: turbo not found
CI=1 pnpm test   -> failed before execution: vitest not found
```

Therefore, this review relies on the supplied source, tests, documentation, and recorded evidence in the repository. The repository's own documented baseline reports the compiler CLI verifier passing for 22 registered targets, React/Vue registry imports, CLI checks, and five app compile commands, but that reported baseline should be re-run in a dependency-installed checkout before release decisions.

## 6. Prioritized action plan

### P0 — protect the neutral document boundary

1. Add duplicate-ID detection and document-level identity tests.
2. Define and test manifest/source/default precedence.
3. Add a composed validation API or clearly document structural versus registry-aware validation.

### P1 — make compiler support claims operational

1. Add machine-readable target kinds and capability statuses.
2. Create a common conformance fixture covering props/defaults, imports, nested components, slots, state/events, conditions/loops, and styles.
3. Add React and Vue compile-to-render integration tests.
4. Expand source/manifest reconciliation diagnostics.
5. Add strict diagnostic modes for CI/release builds.

### P1 — complete documentation reconciliation

1. Fix obsolete package names in `docs/examples.md`.
2. Separate proposal sections from implemented behavior in `docs/compiler-architecture.md`.
3. Audit all Markdown links, commands, package names, and output paths.
4. Resolve the missing root license decision before release.

### P2 — reduce compiler bridge complexity

1. Extract named target-lowering passes from `mitosis.ts`.
2. Give each pass focused fixtures and diagnostic assertions.
3. Add source locations and richer diagnostic context.
4. Add source maps only when the target integration warrants them.

## 7. Bottom line

DesignOS's central architecture is correct: neutral `PageDocument` is the durable product model; component source and compiler IR are build-time implementation inputs; renderers consume page data through target adapters; and production persistence/publishing stays with the host.

The repository should proceed as a **React-first, host-owned, compiler-assisted visual builder**, not as a claim of universal cross-framework parity. The next engineering value is in enforcing core document invariants, reconciling manifest/source contracts, proving a small number of end-to-end generated-component paths, and making target capability/diagnostic status machine-readable. Those changes would strengthen the design without undermining its clean separation of concerns.
