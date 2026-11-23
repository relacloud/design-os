import type { ThemeConfig } from "./blocks/types";

type Theme = Partial<ThemeConfig>;

const colorVariables: Array<[keyof ThemeConfig, string]> = [
  ["bg0", "--color-bg-0"], ["bg1", "--color-bg-1"], ["bg2", "--color-bg-2"], ["bg3", "--color-bg-3"], ["bg4", "--color-bg-4"], ["bg5", "--color-bg-5"],
  ["text0", "--color-text-0"], ["text1", "--color-text-1"], ["text2", "--color-text-2"], ["text3", "--color-text-3"],
  ["accent", "--color-green"], ["accentDim", "--color-green-dim"], ["borderDefault", "--color-border-default"], ["borderSubtle", "--color-border-subtle"], ["borderHover", "--color-border-hover"],
];
const allowedFonts = new Set(["DM Sans", "Inter", "Space Grotesk", "Poppins", "Manrope", "Outfit", "Plus Jakarta Sans", "Sora", "Nunito Sans", "Work Sans", "Rubik", "Raleway", "JetBrains Mono", "Fira Code", "Source Code Pro"]);
const safeColor = (value: unknown): value is string => typeof value === "string" && /^#[\da-f]{3,8}$/i.test(value);

export function getOpenPagePreviewStyles(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const theme = value as Theme;
  const declarations: string[] = [];
  for (const [key, variable] of colorVariables) {
    if (safeColor(theme[key])) declarations.push(`${variable}:${theme[key]}`);
  }
  const selectedFonts = [theme.fontSans, theme.fontDisplay, theme.fontMono].filter((font): font is string => typeof font === "string" && allowedFonts.has(font));
  const uniqueFonts = [...new Set(selectedFonts)];
  if (typeof theme.fontSans === "string" && allowedFonts.has(theme.fontSans)) declarations.push(`--font-sans:"${theme.fontSans}",sans-serif`);
  if (typeof theme.fontDisplay === "string" && allowedFonts.has(theme.fontDisplay)) declarations.push(`--font-display:"${theme.fontDisplay}",sans-serif`);
  if (typeof theme.fontMono === "string" && allowedFonts.has(theme.fontMono)) declarations.push(`--font-mono:"${theme.fontMono}",monospace`);
  if (typeof theme.radius === "number" && Number.isFinite(theme.radius)) declarations.push(`--radius-default:${Math.min(32, Math.max(0, theme.radius))}px`);
  if (typeof theme.radiusLg === "number" && Number.isFinite(theme.radiusLg)) declarations.push(`--radius-lg:${Math.min(40, Math.max(0, theme.radiusLg))}px`);
  const accent = safeColor(theme.accent) ? theme.accent : undefined;
  const accentRgb = accent ? hexToRgb(accent) : undefined;
  if (accentRgb) declarations.push(`--color-accent-rgb:${accentRgb}`, `--color-green-glow:rgba(${accentRgb},0.12)`, `--color-green-glow2:rgba(${accentRgb},0.06)`);
  const fontImport = uniqueFonts.length
    ? `@import url("https://fonts.googleapis.com/css2?${uniqueFonts.map((font) => `family=${encodeURIComponent(font)}:wght@400;500;600;700`).join("&")}&display=swap");`
    : "";
  return declarations.length ? `${fontImport}:root{${declarations.join(";")}} #designos-canvas-root{min-height:100vh;background:var(--color-bg-0);color:var(--color-text-0);font-family:var(--font-sans)}` : "";
}

function hexToRgb(hex: string): string | undefined {
  const normalized = hex.slice(1);
  const full = normalized.length === 3 ? [...normalized].map((digit) => digit + digit).join("") : normalized;
  if (full.length !== 6) return undefined;
  const values = [0, 2, 4].map((index) => Number.parseInt(full.slice(index, index + 2), 16));
  return values.every(Number.isFinite) ? values.join(", ") : undefined;
}
