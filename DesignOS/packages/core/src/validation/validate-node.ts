import { PageNode } from "../types/node";
import { ValidationIssue } from "./types";

export function validateNode(
  node: PageNode,
  path = "root"
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!node.id) {
    issues.push({
      path,
      message: "Node id is required"
    });
  }

  if (!node.type) {
    issues.push({
      path,
      message: "Node type is required"
    });
  }

  if (!Array.isArray(node.children)) {
    issues.push({
      path,
      message:
        "children must be an array"
    });
  }

  for (let i = 0; i < node.children.length; i++) {
    issues.push(
      ...validateNode(
        node.children[i],
        `${path}.children[${i}]`
      )
    );
  }

  return issues;
}