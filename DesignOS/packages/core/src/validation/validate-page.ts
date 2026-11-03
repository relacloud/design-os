import { PageDocument } from "../types/page";
import { PageDocumentSchema } from "../schemas/page.schema";
import { ValidationResult } from "./types";
import { validateNode } from "./validate-node";

export function validatePage(
  page: PageDocument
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
  }

  issues.push(
    ...validateNode(page.root)
  );

  return {
    valid: issues.length === 0,
    issues
  };
}