import { PageDocumentSchema } from "../schemas/page.schema";
import { ValidationResult } from "./types";
import { validateNode } from "./validate-node";
import type { PageNode } from "../types/node";

function validateUniqueNodeIds(root: PageNode): { path: string; message: string }[] {
  const issues: { path: string; message: string }[] = [];
  const firstPaths = new Map<string, string>();
  const visit = (node: PageNode, path: string): void => {
    const firstPath = firstPaths.get(node.id);
    if (firstPath) {
      issues.push({ path, message: `Duplicate node id '${node.id}'; first used at ${firstPath}` });
    } else {
      firstPaths.set(node.id, path);
    }
    node.children.forEach((child, index) => visit(child, `${path}.children[${index}]`));
    Object.entries(node.slots ?? {}).forEach(([name, children]) => children.forEach((child, index) => visit(child, `${path}.slots.${name}[${index}]`)));
  };
  visit(root, "root");
  return issues;
}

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
  issues.push(...validateUniqueNodeIds(result.data.root));

  return {
    valid: issues.length === 0,
    issues
  };
}
