import { ComponentManifest } from "../types/component";

export interface ComponentDefinition {
  manifest: ComponentManifest;

  defaults?: Record<
    string,
    unknown
  >;
}