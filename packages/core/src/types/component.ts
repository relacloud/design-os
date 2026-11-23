import type { PageNode } from "./node";
import type { FieldDefinition } from "./field";

export interface ComponentCapabilities {
  canHaveChildren?: boolean;
  draggable?: boolean;
  duplicatable?: boolean;
  deletable?: boolean;
}

export interface ComponentSlotDefinition {
  /** Stable serialized slot key; do not localize or derive from display text. */
  name: string;
  label: string;
  minChildren?: number;
  maxChildren?: number;
  allowedComponents?: string[];
  disallowedComponents?: string[];
  defaultChildren?: PageNode[];
}

export interface ComponentManifest {
  type: string;
  displayName: string;
  category?: string;
  fields: FieldDefinition[];
  slots?: ComponentSlotDefinition[];
  capabilities?: ComponentCapabilities;
}
