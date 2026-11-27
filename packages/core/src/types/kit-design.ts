export type KitDesignValue = string | number;

export interface KitDesignOption {
  value: string;
  label: string;
}

interface KitDesignTokenBase {
  id: string;
  label: string;
  description?: string;
  group?: string;
  cssVariable: string;
}

export type KitDesignToken =
  | (KitDesignTokenBase & {
      type: "color";
      default: string;
    })
  | (KitDesignTokenBase & {
      type: "font-family" | "select";
      default: string;
      options: KitDesignOption[];
    })
  | (KitDesignTokenBase & {
      type: "number";
      default: number;
      min: number;
      max: number;
      step: number;
      unit?: "" | "px" | "rem" | "em" | "%";
    });

export interface KitDesignPreset {
  id: string;
  name: string;
  description?: string;
  values: Record<string, KitDesignValue>;
}

export interface KitDesignManifest {
  schemaVersion: "1";
  name: string;
  description?: string;
  tokens: KitDesignToken[];
  presets: KitDesignPreset[];
}
