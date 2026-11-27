import type { ComponentType } from "react";
import type { DesignDocument, KitDesignManifest } from "@designos/core";
import type { DesignPublisher } from "./design-publisher";

export interface DesignPanelProps {
  /** Temporary versioned design value. It is not page history or autosaved. */
  value: DesignDocument;
  onChange(value: DesignDocument): void;
}

interface EditorDesignBaseOptions {
  /** Initial versioned design document for this editor session. */
  initialValue: DesignDocument;
  /** Stable host-owned site or design identifier. */
  siteId: string;
  /** Override the built-in kit-manifest CSS-variable projection. */
  getPreviewStyles?: (value: DesignDocument) => string;
  /** Host-owned persistence/publishing behavior. */
  publisher: DesignPublisher;
  expectedRevision?: string;
}

export type EditorDesignOptions = EditorDesignBaseOptions &
  (
    | {
        /** Legacy or host-specific controls for a design schema. */
        Panel: ComponentType<DesignPanelProps>;
        manifest?: never;
        kitId?: never;
      }
    | {
        /** Declarative kit schema rendered by the editor's standard controls. */
        manifest: KitDesignManifest;
        /** Stable package ID used as the design-document token group. */
        kitId: string;
        Panel?: never;
      }
  );
