export interface RuntimeDataCacheKeyParts {
  componentType: string;
  nodeId: string;
  authoredProps: Readonly<Record<string, unknown>>;
  dataContext?: unknown;
  parentId?: string;
  slotName?: string;
}

function canonical(value: unknown, seen: WeakSet<object>): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "undefined";
  if (seen.has(value)) throw new TypeError("Runtime cache key input cannot contain circular references");
  seen.add(value);
  let output: string;
  if (Array.isArray(value)) output = `[${value.map((item) => canonical(item, seen)).join(",")}]`;
  else {
    const record = value as Record<string, unknown>;
    output = `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${canonical(record[key], seen)}`).join(",")}}`;
  }
  seen.delete(value);
  return output;
}

/** Stable across object-key insertion order; use this same helper for targeted cache invalidation. */
export function createRuntimeDataCacheKey(parts: RuntimeDataCacheKeyParts): string {
  return canonical(parts, new WeakSet());
}
