import { describe, expect, it } from "vitest";
import { createRuntimeDataCache } from "./create-runtime-data-cache";
import { createRuntimeDataCacheKey } from "./create-runtime-data-cache-key";

describe("runtime data cache", () => {
  it("expires entries using TTL", () => {
    let now = 100;
    const cache = createRuntimeDataCache({ now: () => now });
    cache.set("a", { value: 1 }, 20);
    expect(cache.get("a")).toEqual({ value: 1 });
    now = 120;
    expect(cache.get("a")).toBeUndefined();
  });

  it("evicts least-recently-used entries when bounded", () => {
    const cache = createRuntimeDataCache({ maxEntries: 2 });
    cache.set("a", { value: "a" }, 1000);
    cache.set("b", { value: "b" }, 1000);
    cache.get("a");
    cache.set("c", { value: "c" }, 1000);
    expect(cache.get("a")).toBeDefined();
    expect(cache.get("b")).toBeUndefined();
  });

  it("invalidates one key or all keys", () => {
    const cache = createRuntimeDataCache();
    cache.set("a", { value: "a" }, 1000);
    cache.set("b", { value: "b" }, 1000);
    cache.invalidate("a");
    expect(cache.get("a")).toBeUndefined();
    expect(cache.get("b")).toBeDefined();
    cache.invalidate();
    expect(cache.get("b")).toBeUndefined();
  });

  it("generates stable keys for targeted invalidation and distinguishes location/context", () => {
    const key = createRuntimeDataCacheKey({ componentType: "Card", nodeId: "n1", authoredProps: { b: 2, a: 1 }, dataContext: { user: "u1" }, parentId: "p1", slotName: "body" });
    const reordered = createRuntimeDataCacheKey({ componentType: "Card", nodeId: "n1", authoredProps: { a: 1, b: 2 }, dataContext: { user: "u1" }, parentId: "p1", slotName: "body" });
    const moved = createRuntimeDataCacheKey({ componentType: "Card", nodeId: "n1", authoredProps: { a: 1, b: 2 }, dataContext: { user: "u1" }, parentId: "p2", slotName: "body" });
    expect(key).toBe(reordered);
    expect(key).not.toBe(moved);
    expect(() => createRuntimeDataCacheKey({ componentType: "Card", nodeId: "n1", authoredProps: { bad: (() => { const cycle: Record<string, unknown> = {}; cycle.self = cycle; return cycle; })() } })).toThrow(/circular/);
  });
});
