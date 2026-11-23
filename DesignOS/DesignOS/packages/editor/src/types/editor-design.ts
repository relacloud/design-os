import type { ComponentType } from "react";
import type { DesignPublisher } from "./design-publisher";

export interface DesignPanelProps {
  /** Temporary JSON-serializable design value. It is not page history or autosaved. */
  value: unknown;
  onChange(value: unknown): void;
}

export interface EditorDesignOptions {
  /** Initial design value for this editor session. */
  initialValue: unknown;
  /** Stable host-owned site or design identifier. */
  siteId: string;
  /** Host-owned controls for editing this app's design schema. */
  Panel: ComponentType<DesignPanelProps>;
  /** Convert the current design to CSS applied only inside the iframe preview. */
  getPreviewStyles?: (value: unknown) => string;
  /** Host-owned persistence/publishing behavior. */
  publisher: DesignPublisher;
  expectedRevision?: string;
}
