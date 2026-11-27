import type {
  DesignDocument,
  KitDesignManifest,
  KitDesignToken,
  KitDesignValue,
} from "@designos/core";

const COLOR_VALUE = /^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{4}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/;
const OPTION_VALUE = /^[A-Za-z0-9][A-Za-z0-9 _.,'-]*$/;
const CSS_VARIABLE = /^--[A-Za-z_][A-Za-z0-9_-]*$/;
const CSS_UNITS = new Set(["", "px", "rem", "em", "%"]);

function isStepAligned(value: number, min: number, step: number): boolean {
  const steps = (value - min) / step;
  return Math.abs(steps - Math.round(steps)) < 1e-9;
}

export function isValidKitDesignValue(
  token: KitDesignToken,
  value: unknown,
): value is KitDesignValue {
  switch (token.type) {
    case "color":
      return typeof value === "string" && COLOR_VALUE.test(value);
    case "font-family":
    case "select":
      return (
        typeof value === "string" &&
        OPTION_VALUE.test(value) &&
        token.options.some((option) => option.value === value)
      );
    case "number":
      return (
        typeof value === "number" &&
        Number.isFinite(value) &&
        Number.isFinite(token.min) &&
        Number.isFinite(token.max) &&
        Number.isFinite(token.step) &&
        token.min <= token.max &&
        token.step > 0 &&
        value >= token.min &&
        value <= token.max &&
        isStepAligned(value, token.min, token.step)
      );
  }
}

export function resolveKitDesignValues(
  manifest: KitDesignManifest,
  values: Record<string, unknown> | undefined,
): Record<string, KitDesignValue> {
  const resolved: Record<string, KitDesignValue> = {};
  for (const token of manifest.tokens) {
    const value = values?.[token.id];
    resolved[token.id] = isValidKitDesignValue(token, value)
      ? value
      : token.default;
  }
  return resolved;
}

export function applyKitDesignPreset(
  manifest: KitDesignManifest,
  presetId: string,
): Record<string, KitDesignValue> | undefined {
  const preset = manifest.presets.find((candidate) => candidate.id === presetId);
  if (!preset) return undefined;
  return resolveKitDesignValues(manifest, preset.values);
}

export function projectKitDesignStyles(
  manifest: KitDesignManifest,
  kitId: string,
  design: DesignDocument,
): string {
  const values = resolveKitDesignValues(manifest, design.tokens[kitId]);
  const declarations: string[] = [];
  for (const token of manifest.tokens) {
    if (!CSS_VARIABLE.test(token.cssVariable)) continue;
    const value = values[token.id];
    if (!isValidKitDesignValue(token, value)) continue;
    if (token.type === "number" && !CSS_UNITS.has(token.unit ?? "")) continue;
    const cssValue =
      token.type === "font-family"
        ? `"${value}"`
        : token.type === "number"
          ? `${value}${token.unit ?? ""}`
          : value;
    declarations.push(`  ${token.cssVariable}: ${cssValue};`);
  }
  return declarations.length > 0 ? `:root {\n${declarations.join("\n")}\n}` : "";
}

export function getKitDesignValues(
  manifest: KitDesignManifest,
  kitId: string,
  design: DesignDocument,
): Record<string, KitDesignValue> {
  return resolveKitDesignValues(manifest, design.tokens[kitId]);
}
