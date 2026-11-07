import type { ComponentManifest } from "../types/component";
import { createFieldDefaultValue } from "./create-field-default-value";

export function buildDefaultProps(manifest: ComponentManifest): Record<string, unknown> {
  return Object.fromEntries(
    manifest.fields.map((field) => [field.name, createFieldDefaultValue(field)]),
  );
}
