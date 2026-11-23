import type { RuntimeDataCache, RuntimeResolvedProps } from "../types/runtime";

export interface MemoryRuntimeDataCacheOptions {
  maxEntries?: number;
  now?: () => number;
}

/** Process-local cache only; never persisted into page documents or browser storage. */
export function createRuntimeDataCache(options: MemoryRuntimeDataCacheOptions = {}): RuntimeDataCache {
  const maxEntries = Math.max(1, options.maxEntries ?? 100);
  const now = options.now ?? Date.now;
  const entries = new Map<string, { value: RuntimeResolvedProps; expiresAt: number }>();

  return {
    get(key) {
      const entry = entries.get(key);
      if (!entry) return undefined;
      if (entry.expiresAt <= now()) {
        entries.delete(key);
        return undefined;
      }
      // Refresh insertion order to provide least-recently-used eviction.
      entries.delete(key);
      entries.set(key, entry);
      return entry.value;
    },
    set(key, value, ttlMs) {
      if (ttlMs <= 0) {
        entries.delete(key);
        return;
      }
      entries.delete(key);
      entries.set(key, { value, expiresAt: now() + ttlMs });
      while (entries.size > maxEntries) entries.delete(entries.keys().next().value!);
    },
    invalidate(key) {
      if (key === undefined) entries.clear();
      else entries.delete(key);
    },
  };
}
