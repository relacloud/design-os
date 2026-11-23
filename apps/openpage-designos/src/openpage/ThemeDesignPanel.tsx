import { useEffect, useState, type CSSProperties } from "react";
import type { DesignPanelProps } from "@designos/editor";
import type { ThemeConfig } from "./blocks/types";
import { googleFontOptions, resolveTheme, themePresets } from "./theme-presets";

type Theme = Partial<ThemeConfig>;
type ColorKey = "bg0" | "bg1" | "bg2" | "bg3" | "bg4" | "bg5" | "text0" | "text1" | "text2" | "text3" | "accent" | "accentDim" | "borderDefault" | "borderSubtle" | "borderHover";
interface ColorDefinition { key: ColorKey; label: string }

const groups: Array<{ title: string; defaultOpen?: boolean; colors: ColorDefinition[] }> = [
  { title: "Backgrounds", defaultOpen: true, colors: [{ key: "bg0", label: "Base" }, { key: "bg1", label: "Surface 1" }, { key: "bg2", label: "Surface 2" }, { key: "bg3", label: "Surface 3" }, { key: "bg4", label: "Surface 4" }, { key: "bg5", label: "Surface 5" }] },
  { title: "Text", colors: [{ key: "text0", label: "Primary" }, { key: "text1", label: "Secondary" }, { key: "text2", label: "Muted" }, { key: "text3", label: "Dimmed" }] },
  { title: "Accent", defaultOpen: true, colors: [{ key: "accent", label: "Accent" }, { key: "accentDim", label: "Accent Dim" }] },
  { title: "Borders", colors: [{ key: "borderDefault", label: "Default" }, { key: "borderSubtle", label: "Subtle" }, { key: "borderHover", label: "Hover" }] },
];

const sectionLabel: CSSProperties = { margin: "0 0 8px", color: "#71717a", fontSize: 10, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" };

function ColorInput({ label, value, onInput, onChange }: { label: string; value: string; onInput(value: string): void; onChange(value: string): void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commitDraft = () => {
    if (/^#[\da-f]{6}$/i.test(draft)) onChange(draft);
    else setDraft(value);
  };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <input aria-label={`${label} color picker`} type="color" value={value} onInput={(event) => onInput(event.currentTarget.value)} onChange={(event) => onChange(event.currentTarget.value)} style={{ width: 28, height: 28, padding: 2, cursor: "pointer" }} />
      <input aria-label={`${label} hex value`} type="text" value={draft} onChange={(event) => setDraft(event.currentTarget.value)} onBlur={commitDraft} onKeyDown={(event) => { if (event.key === "Enter") { commitDraft(); event.currentTarget.blur(); } }} style={{ width: 78, padding: "5px 6px", fontFamily: "monospace", fontSize: 10 }} />
    </div>
  );
}

function ColorGroup({ title, colors, theme, defaultOpen, update }: { title: string; colors: ColorDefinition[]; theme: ThemeConfig; defaultOpen?: boolean; update(patch: Theme): void }) {
  return (
    <details open={defaultOpen} style={{ marginBottom: 8, border: "1px solid #2a2a2f", borderRadius: 8, overflow: "hidden" }}>
      <summary style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 10px", cursor: "pointer", background: "#18181b", listStyle: "none" }}>
        <span style={{ fontSize: 11, fontWeight: 650 }}>{title}</span>
        <span style={{ display: "flex", gap: 3 }}>
          {colors.slice(0, 4).map((color) => <span key={color.key} aria-hidden="true" style={{ width: 11, height: 11, borderRadius: 2, border: "1px solid #3a3a3f", background: theme[color.key] }} />)}
        </span>
      </summary>
      <div style={{ padding: "10px", background: "#0f0f12" }}>
        {colors.map((color) => (
          <div key={color.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
            <span style={{ color: "#a1a1aa", fontSize: 11 }}>{color.label}</span>
            <ColorInput label={color.label} value={theme[color.key]} onInput={(next) => update({ [color.key]: next })} onChange={(next) => update({ [color.key]: next })} />
          </div>
        ))}
      </div>
    </details>
  );
}

export function OpenPageThemeDesignPanel({ value, onChange }: DesignPanelProps) {
  const partial = value && typeof value === "object" ? value as Theme : {};
  const theme = resolveTheme(partial);
  const update = (patch: Theme) => onChange({ ...theme, ...patch });
  const activePreset = themePresets.find((preset) => Object.entries(preset.theme).every(([key, setting]) => theme[key as keyof ThemeConfig] === setting))?.id;
  const fontFields: Array<{ key: "fontSans" | "fontDisplay" | "fontMono"; label: string }> = [
    { key: "fontSans", label: "Body" }, { key: "fontDisplay", label: "Display" }, { key: "fontMono", label: "Mono" },
  ];

  return (
    <div>
      <section style={{ marginBottom: 18 }}>
        <h4 style={sectionLabel}>Presets</h4>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 6 }}>
          {themePresets.map((preset) => (
            <button key={preset.id} type="button" aria-pressed={activePreset === preset.id} aria-label={`Apply ${preset.name} preset`} onClick={() => onChange({ ...preset.theme })} style={{ padding: 8, textAlign: "left", borderColor: activePreset === preset.id ? "#22c55e" : "#2a2a2f" }}>
              <span aria-hidden="true" style={{ display: "flex", gap: 3, marginBottom: 6 }}>
                {[preset.theme.bg0, preset.theme.bg2, preset.theme.accent, preset.theme.text0].map((color, index) => <span key={index} style={{ width: 12, height: 12, borderRadius: 2, background: color }} />)}
              </span>
              <span style={{ fontSize: 10, fontWeight: 600 }}>{preset.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 18 }}>
        <h4 style={sectionLabel}>Colors</h4>
        {groups.map((group) => <ColorGroup key={group.title} {...group} theme={theme} update={update} />)}
      </section>

      <section style={{ marginBottom: 18 }}>
        <h4 style={sectionLabel}>Fonts</h4>
        {fontFields.map(({ key, label }) => (
          <label key={key} style={{ display: "block", marginBottom: 10, color: "#a1a1aa", fontSize: 11 }}>
            <span style={{ display: "block", marginBottom: 4 }}>{label}</span>
            <select aria-label={`${label} font`} value={theme[key]} onChange={(event) => update({ [key]: event.currentTarget.value })} style={{ padding: "7px 8px", fontFamily: `"${theme[key]}", sans-serif` }}>
              {googleFontOptions.map((font) => <option key={font} value={font}>{font}</option>)}
            </select>
          </label>
        ))}
      </section>

      <section>
        <h4 style={sectionLabel}>Radius</h4>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {([ ["radius", "Default", 24], ["radiusLg", "Large", 32] ] as const).map(([key, label, max]) => (
            <label key={key} style={{ color: "#a1a1aa", fontSize: 11 }}>
              <span style={{ display: "block", marginBottom: 4 }}>{label}</span>
              <input aria-label={`${label} radius`} type="number" min={0} max={max} value={theme[key]} onChange={(event) => {
                const next = Number(event.currentTarget.value);
                if (Number.isFinite(next)) update({ [key]: Math.min(max, Math.max(0, next)) });
              }} />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
