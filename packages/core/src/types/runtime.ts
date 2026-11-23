import type { PageNode } from "./node";

export type RuntimeResolveTrigger = "initial" | "props-change" | "move" | "forced";

export interface RuntimeResolveContext {
  /** The source page node is read-only; runtime output must not be written back to it. */
  node: Readonly<PageNode>;
  authoredProps: Readonly<Record<string, unknown>>;
  trigger: RuntimeResolveTrigger;
  parentId?: string;
  slotName?: string;
  /** Host-provided runtime data; never serialized into PageDocument. */
  dataContext?: unknown;
  signal: AbortSignal;
}

export type RuntimeResolvedProps = Readonly<Record<string, unknown>>;
export type RuntimeDataResolver = (context: RuntimeResolveContext) => Promise<RuntimeResolvedProps> | RuntimeResolvedProps;

export interface RuntimeDataCache {
  get(key: string): RuntimeResolvedProps | undefined;
  set(key: string, value: RuntimeResolvedProps, ttlMs: number): void;
  invalidate(key?: string): void;
}

export interface RuntimeResolverDefinition {
  resolve: RuntimeDataResolver;
  /** Opt-in cache. No cache is used unless explicitly supplied. */
  cache?: RuntimeDataCache;
  cacheTtlMs?: number;
}

export type RuntimeResolverMap = Readonly<Record<string, RuntimeDataResolver | RuntimeResolverDefinition>>;

export interface RuntimeActionRequest {
  name: string;
  payload: unknown;
  nodeId: string;
  componentType: string;
  /** Host-provided context is passed out-of-band; it is not page-authored JSON. */
  dataContext?: unknown;
}

export type RuntimeActionResult<T = unknown> =
  | { ok: true; data?: T }
  | { ok: false; error: string; code?: string };

/** The application owns this boundary (including validation, authentication, and server-side secrets). */
export type RuntimeActionDispatcher = (request: RuntimeActionRequest) => Promise<RuntimeActionResult> | RuntimeActionResult;
