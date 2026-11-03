import { ComponentRegistry } from "../registry/component-registry";
import { PageNode } from "../types/node";
import { ValidationIssue } from "./types";
import { validateNodeProps } from "./validate-node-props";

function validateTree(
  node: PageNode,
  registry: ComponentRegistry,
  path: string
): ValidationIssue[] {

  const issues: ValidationIssue[] = [];

  const manifest =
    registry.get(node.type);

  if (!manifest) {

    issues.push({
      path,

      message:
        `Component '${node.type}' is not registered`
    });

    return issues;
  }

  issues.push(
    ...validateNodeProps(
      manifest,
      node.props,
      path
    )
  );

  if (
    node.children.length > 0 &&
    !manifest.capabilities
      ?.canHaveChildren
  ) {
    issues.push({
      path,

      message:
        `Component '${node.type}' does not support children`
    });
  }

  node.children.forEach(
    (child, index) => {
      issues.push(
        ...validateTree(
          child,
          registry,
          `${path}.children[${index}]`
        )
      );
    }
  );

  return issues;
}

export function validatePageAgainstRegistry(
  root: PageNode,
  registry: ComponentRegistry
): ValidationIssue[] {

  return validateTree(
    root,
    registry,
    "root"
  );
}