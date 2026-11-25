import type { ComponentType } from "react";
import type { DesignDocument } from "@designos/core";
import type { DesignPublisher } from "./design-publisher";

export interface DesignPanelProps {
  /** Temporary versioned design value. It is not page history or autosaved. */
  value: DesignDocument;
  onChange(value: DesignDocument): void;
}

export interface EditorDesignOptions {
  /** Initial versioned design document for this editor session. */
  initialValue: DesignDocument;
  /** Stable host-owned site or design identifier. */
  siteId: string;
  /** Host-owned controls for editing this app's design schema. */
  Panel: ComponentType<DesignPanelProps>;
  /** Convert the current design to CSS applied only inside the iframe preview. */
  getPreviewStyles?: (value: DesignDocument) => string;
  /** Host-owned persistence/publishing behavior. */
  publisher: DesignPublisher;
  expectedRevision?: string;
}
