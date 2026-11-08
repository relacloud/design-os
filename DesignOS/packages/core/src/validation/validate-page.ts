import { PageDocumentSchema } from "../schemas/page.schema";
import { ValidationResult } from "./types";
import { validateNode } from "./validate-node";

export function validatePage(
  page: unknown
): ValidationResult {
  const result =
    PageDocumentSchema.safeParse(page);

  const issues = [];

  if (!result.success) {
    for (const error of result.error.issues) {
      issues.push({
        path: error.path.join("."),
        message: error.message
      });
    }
    return {
      valid: false,
      issues
    };
  }

  issues.push(
    ...validateNode(result.data.root)
  );

  return {
    valid: issues.length === 0,
    issues
  };
}
