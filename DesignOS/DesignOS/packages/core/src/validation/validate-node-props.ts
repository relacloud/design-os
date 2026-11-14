import { ComponentManifest } from "../types/component";
import { ValidationIssue } from "./types";
import { validateFieldValue } from "./validate-field-value";

export function validateNodeProps(
  manifest: ComponentManifest,
  props: Record<string, unknown>,
  path: string
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  const fields = new Map(
    manifest.fields.map(field => [field.name, field])
  );

  // Validate declared fields
  for (const field of manifest.fields) {
    const value = props[field.name];

    // Required field validation
    if (
      field.required &&
      (value === undefined ||
        value === null ||
        value === "")
    ) {
      issues.push({
        path: `${path}.${field.name}`,
        message: `Required field '${field.name}' is missing`
      });

      continue;
    }

    // Skip optional undefined values
    if (value === undefined) {
      continue;
    }

    // Type-specific validation
    const fieldErrors = validateFieldValue(
      field,
      value
    );

    for (const error of fieldErrors) {
      issues.push({
        path: `${path}.${field.name}`,
        message: error
      });
    }
  }

  // Detect unknown properties
  for (const propName of Object.keys(props)) {
    if (!fields.has(propName)) {
      issues.push({
        path: `${path}.${propName}`,
        message: `Unknown property '${propName}' for component '${manifest.type}'`
      });
    }
  }

  return issues;
}