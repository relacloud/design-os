import { FieldDefinition } from "./field";

export interface ComponentCapabilities {
  canHaveChildren?: boolean;

  draggable?: boolean;

  duplicatable?: boolean;

  deletable?: boolean;
}

export interface ComponentManifest {
  type: string;

  displayName: string;

  category?: string;

  fields: FieldDefinition[];

  capabilities?: ComponentCapabilities;
}