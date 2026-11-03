import { ComponentManifest } from "../types/component";
import { ValidationResult } from "./types";

export function validateComponentManifest(
  manifest: ComponentManifest
): ValidationResult {
  const issues = [];

  if (!manifest.type?.trim()) {
    issues.push({
      path: "type",
      message: "Component type is required"
    });
  }

  if (!manifest.displayName?.trim()) {
    issues.push({
      path: "displayName",
      message:
        "Display name is required"
    });
  }

  const fieldNames =
    new Set<string>();

  for (const field of manifest.fields) {
    if (fieldNames.has(field.name)) {
      issues.push({
        path: `field.${field.name}`,
        message:
          "Duplicate field name"
      });
    }

    fieldNames.add(field.name);
  }

  return {
    valid: issues.length === 0,
    issues
  };
}