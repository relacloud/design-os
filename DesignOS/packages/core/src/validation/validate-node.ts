import type { PageNode } from "../types/node";
import type { ValidationIssue } from "./types";

export function validateNode(node: PageNode, path = "root"): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!node.id) issues.push({ path, message: "Node id is required" });
  if (!node.type) issues.push({ path, message: "Node type is required" });

  if (!Array.isArray(node.children)) {
    issues.push({ path, message: "children must be an array" });
  } else {
    node.children.forEach((child, index) => issues.push(...validateNode(child, `${path}.children[${index}]`)));
  }

  if (node.slots !== undefined && (!node.slots || typeof node.slots !== "object" || Array.isArray(node.slots))) {
    issues.push({ path, message: "slots must be a map of child arrays" });
  } else {
    for (const [name, children] of Object.entries(node.slots ?? {})) {
      const slotPath = `${path}.slots.${name}`;
      if (!Array.isArray(children)) {
        issues.push({ path: slotPath, message: "slot children must be an array" });
      } else {
        children.forEach((child, index) => issues.push(...validateNode(child, `${slotPath}[${index}]`)));
      }
    }
  }

  return issues;
}
