import type { DesignDocument, DesignTokenValue } from "@designos/core";

export interface DesignRuntime {
  readonly document: DesignDocument;
  get(group: string, key: string): DesignTokenValue | undefined;
  string(group: string, key: string, fallback: string): string;
  number(group: string, key: string, fallback: number): number;
  cssVariables(): Record<string, string>;
}

const colors: Record<string, string> = {
  bg0: "#09090b", bg1: "#0f0f12", bg2: "#18181b", bg3: "#1e1e23", bg4: "#27272a", bg5: "#303036",
  text0: "#fafafa", text1: "#a1a1aa", text2: "#71717a", text3: "#52525b",
  accent: "#22c55e", accentDim: "#16a34a", borderDefault: "#2a2a2f", borderSubtle: "#1f1f24", borderHover: "#3a3a3f",
};
const colorVariables: Record<string, string> = {
  bg0: "--color-bg-0", bg1: "--color-bg-1", bg2: "--color-bg-2", bg3: "--color-bg-3", bg4: "--color-bg-4", bg5: "--color-bg-5",
  text0: "--color-text-0", text1: "--color-text-1", text2: "--color-text-2", text3: "--color-text-3",
  accent: "--color-green", accentDim: "--color-green-dim", borderDefault: "--color-border-default", borderSubtle: "--color-border-subtle", borderHover: "--color-border-hover",
};

function safeColor(value: string, fallback: string): string {
  return /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value) ? value : fallback;
}
function safeFont(value: string, fallback: string): string {
  const sanitized = value.replace(/[^a-zA-Z0-9 _-]/g, "").trim();
  return sanitized || fallback;
}
function safeRadius(value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.min(64, Math.max(0, value)) : fallback;
}
function accentRgb(hex: string): string {
  const normalized = hex.length === 4 ? [...hex.slice(1)].map((part) => `${part}${part}`).join("") : hex.slice(1);
  if (!/^[\da-f]{6}$/i.test(normalized)) return "34, 197, 94";
  return [0, 2, 4].map((index) => Number.parseInt(normalized.slice(index, index + 2), 16)).join(", ");
}

/**
 * Resolve grouped design tokens and the standard DesignOS CSS variable vocabulary.
 * Target renderers may serialize this record using their native style mechanism.
 */
export function createDesignRuntime(document: DesignDocument): DesignRuntime {
  const get = (group: string, key: string): DesignTokenValue | undefined => {
    const value = document.tokens[group]?.[key];
    return typeof value === "string" || typeof value === "number" ? value : undefined;
  };
  const color = (key: string): string => safeColor(
    createDesignRuntimeValue(get("colors", key), colors[key]!),
    colors[key]!,
  );
  const radius = (key: string, fallback: number): number => {
    const value = get("radii", key);
    return safeRadius(typeof value === "number" ? value : fallback, fallback);
  };
  const cssVariables = (): Record<string, string> => {
    const resolvedColors = Object.fromEntries(Object.keys(colorVariables).map((key) => [key, color(key)]));
    const accent = resolvedColors.accent;
    const baseRadius = radius("radius", 8);
    const largeRadius = Math.max(baseRadius, radius("radiusLg", 12));
    const font = (key: string, fallback: string, system: string) => `"${safeFont(String(get("fonts", key) ?? fallback), fallback)}", ${system}`;
    const rgb = accentRgb(accent);
    return {
      ...Object.fromEntries(Object.entries(resolvedColors).map(([key, value]) => [colorVariables[key]!, value])),
      "--color-green-glow": `rgba(${rgb}, 0.12)`,
      "--color-green-glow2": `rgba(${rgb}, 0.06)`,
      "--color-accent-rgb": rgb,
      "--font-sans": font("fontSans", "DM Sans", "ui-sans-serif, system-ui, sans-serif"),
      "--font-display": font("fontDisplay", "Space Grotesk", "ui-sans-serif, system-ui, sans-serif"),
      "--font-mono": font("fontMono", "JetBrains Mono", "ui-monospace, monospace"),
      "--radius-sm": `${Math.round(baseRadius / 2)}px`,
      "--radius-md": `${baseRadius}px`,
      "--radius-lg": `${largeRadius}px`,
      "--radius-xl": `${largeRadius + Math.round(baseRadius / 2)}px`,
      "--radius-2xl": `${largeRadius * 2}px`,
    };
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
    cssVariables,
  };
}

function createDesignRuntimeValue(value: DesignTokenValue | undefined, fallback: string | number): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : String(fallback);
}
