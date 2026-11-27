import { useEffect, useState } from "react";
import type { DesignDocument, KitDesignManifest, KitDesignToken } from "@designos/core";
import {
  applyKitDesignPreset,
  getKitDesignValues,
  isValidKitDesignValue,
  resolveKitDesignValues,
} from "./kit-design-utils";

interface Props {
  manifest: KitDesignManifest;
  kitId: string;
  value: DesignDocument;
  onChange(value: DesignDocument): void;
}

function toPickerHex(value: string): string {
  if (/^#[\da-f]{6}$/i.test(value)) return value;
  if (/^#[\da-f]{3}$/i.test(value)) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }
  if (/^#[\da-f]{4}$/i.test(value)) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }
  if (/^#[\da-f]{8}$/i.test(value)) return value.slice(0, 7);
  return "#000000";
}

type ColorKitToken = Extract<KitDesignToken, { type: "color" }>;
type NumberKitToken = Extract<KitDesignToken, { type: "number" }>;

function ColorTokenControl({
  id,
  token,
  value,
  onChange,
}: {
  id: string;
  token: ColorKitToken;
  value: string;
  onChange(value: string): void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => {
    if (isValidKitDesignValue(token, draft)) onChange(draft);
    else setDraft(value);
  };
  return (
    <div className="dos-kit-design-color-control">
      <input
        type="color"
        aria-label={`${token.label} color picker`}
        value={toPickerHex(value)}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
      <input
        id={id}
        type="text"
        aria-label={token.label}
        value={draft}
        pattern="^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{4}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$"
        onChange={(event) => setDraft(event.currentTarget.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
      />
    </div>
  );
}

function NumberTokenControl({
  id,
  token,
  value,
  onChange,
}: {
  id: string;
  token: NumberKitToken;
  value: number;
  onChange(value: number): void;
}) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = () => {
    const nextValue = Number(draft);
    if (draft.trim() && isValidKitDesignValue(token, nextValue)) onChange(nextValue);
    else setDraft(String(value));
  };
  return (
    <div className="dos-kit-design-number-control">
      <input
        id={id}
        type="number"
        aria-label={token.label}
        min={token.min}
        max={token.max}
        step={token.step}
        value={draft}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
      />
      {token.unit && <span aria-hidden="true">{token.unit}</span>}
    </div>
  );
}

function groupTokens(tokens: KitDesignToken[]): Array<[string, KitDesignToken[]]> {
  const groups = new Map<string, KitDesignToken[]>();
  for (const token of tokens) {
    const group = token.group?.trim() || "Design";
    groups.set(group, [...(groups.get(group) ?? []), token]);
  }
  return [...groups.entries()];
}

export function KitDesignPanel({ manifest, kitId, value, onChange }: Props) {
  const currentValues = getKitDesignValues(manifest, kitId, value);
  const storedValues = value.tokens[kitId] ?? {};
  const activePreset = manifest.presets.find((preset) =>
    manifest.tokens.every(
      (token) => currentValues[token.id] === preset.values[token.id],
    ),
  );

  const saveValues = (nextValues: Record<string, string | number>) => {
    onChange({
      ...value,
      tokens: {
        ...value.tokens,
        [kitId]: nextValues,
      },
    });
  };

  const updateToken = (token: KitDesignToken, nextValue: unknown) => {
    if (!isValidKitDesignValue(token, nextValue)) return;
    saveValues({
      ...storedValues,
      ...resolveKitDesignValues(manifest, storedValues),
      [token.id]: nextValue,
    });
  };

  const renderControl = (token: KitDesignToken) => {
    const id = `kit-design-${kitId}-${token.id}`;
    const tokenValue = currentValues[token.id];
    if (token.type === "color") {
      return (
        <ColorTokenControl
          id={id}
          token={token}
          value={tokenValue as string}
          onChange={(nextValue) => updateToken(token, nextValue)}
        />
      );
    }
    if (token.type === "number") {
      return (
        <NumberTokenControl
          id={id}
          token={token}
          value={tokenValue as number}
          onChange={(nextValue) => updateToken(token, nextValue)}
        />
      );
    }
    return (
      <select
        id={id}
        aria-label={token.label}
        value={tokenValue as string}
        onChange={(event) => updateToken(token, event.currentTarget.value)}
        style={token.type === "font-family" ? { fontFamily: `"${tokenValue}", sans-serif` } : undefined}
      >
        {token.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  };

  return (
    <div className="dos-kit-design-panel" aria-label={manifest.name}>
      <section aria-label="Design presets">
        <h3>{manifest.name} presets</h3>
        <div className="dos-kit-design-presets">
          {manifest.presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              aria-label={`Apply ${preset.name} preset`}
              aria-pressed={activePreset?.id === preset.id}
              onClick={() => {
                const presetValues = applyKitDesignPreset(manifest, preset.id);
                if (presetValues) saveValues(presetValues);
              }}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </section>
      {groupTokens(manifest.tokens).map(([group, tokens]) => (
        <fieldset className="dos-kit-design-group" key={group}>
          <legend>{group}</legend>
          {tokens.map((token) => (
            <label className="dos-kit-design-token" htmlFor={`kit-design-${kitId}-${token.id}`} key={token.id}>
              <span>
                {token.label}
                {token.description && <small>{token.description}</small>}
              </span>
              {renderControl(token)}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
