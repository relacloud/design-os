import { DesignDocumentSchema } from "../schemas/design.schema";
import type { ValidationResult } from "./types";

export function validateDesign(design: unknown): ValidationResult {
  const result = DesignDocumentSchema.safeParse(design);

  if (!result.success) {
    return {
      valid: false,
      issues: result.error.issues.map((error) => ({
        path: error.path.join("."),
        message: error.message,
      })),
    };
  }

  return { valid: true, issues: [] };
}
