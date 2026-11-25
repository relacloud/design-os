import { DESIGN_SCHEMA_VERSION } from "../constants/versions";

export type DesignTokenValue = string | number;

export type DesignTokenGroup = Record<string, DesignTokenValue>;

export interface DesignDocument {
  schemaVersion: typeof DESIGN_SCHEMA_VERSION;
  siteId: string;
  revision?: string;
  tokens: Record<string, DesignTokenGroup>;
}
