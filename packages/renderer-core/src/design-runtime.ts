import type { DesignDocument, DesignTokenValue } from "@designos/core";

export interface DesignRuntime {
  readonly document: DesignDocument;
  get(group: string, key: string): DesignTokenValue | undefined;
  string(group: string, key: string, fallback: string): string;
  number(group: string, key: string, fallback: number): number;
}

/**
 * Resolve grouped design tokens without assigning target-specific CSS semantics.
 * Target renderers use this contract to build their own native style values.
 */
export function createDesignRuntime(document: DesignDocument): DesignRuntime {
  const get = (group: string, key: string): DesignTokenValue | undefined => {
    const value = document.tokens[group]?.[key];
    return typeof value === "string" || typeof value === "number" ? value : undefined;
  };

  return {
    document,
    get,
    string(group, key, fallback) {
      const value = get(group, key);
      return typeof value === "string" ? value : fallback;
    },
    number(group, key, fallback) {
      const value = get(group, key);
      return typeof value === "number" && Number.isFinite(value) ? value : fallback;
    },
  };
}
