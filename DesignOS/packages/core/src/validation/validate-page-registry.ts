import { ComponentRegistry } from "../registry/component-registry";
import type { ComponentSlotDefinition } from "../types/component";
import type { PageNode } from "../types/node";
import type { ValidationIssue } from "./types";
import { validateNodeProps } from "./validate-node-props";

function validateChildren(
  children: PageNode[],
  registry: ComponentRegistry,
  path: string,
  issues: ValidationIssue[],
  slot?: ComponentSlotDefinition,
): void {
  children.forEach((child, index) => {
    const childPath = `${path}[${index}]`;
    if (slot?.allowedComponents && !slot.allowedComponents.includes(child.type)) {
      issues.push({ path: childPath, message: `Component '${child.type}' is not allowed in slot '${slot.name}'` });
    }
    if (slot?.disallowedComponents?.includes(child.type)) {
      issues.push({ path: childPath, message: `Component '${child.type}' is disallowed in slot '${slot.name}'` });
    }
    issues.push(...validateTree(child, registry, childPath));
  });
}

function validateTree(node: PageNode, registry: ComponentRegistry, path: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const manifest = registry.get(node.type);

  if (!manifest) {
    issues.push({ path, message: `Component '${node.type}' is not registered` });
    return issues;
  }

  issues.push(...validateNodeProps(manifest, node.props, path));
  const slots = manifest.slots ?? [];
  const supportsLegacySingleSlot = slots.length === 1 && !manifest.capabilities?.canHaveChildren;

  if (node.children.length > 0 && !manifest.capabilities?.canHaveChildren && !supportsLegacySingleSlot) {
    issues.push({ path, message: `Component '${node.type}' does not support children` });
  }
  validateChildren(node.children, registry, `${path}.children`, issues, supportsLegacySingleSlot ? slots[0] : undefined);

  const slotByName = new Map(slots.map((slot) => [slot.name, slot]));
  for (const [name, children] of Object.entries(node.slots ?? {})) {
    const slot = slotByName.get(name);
    const slotPath = `${path}.slots.${name}`;
    if (!slot) {
      issues.push({ path: slotPath, message: `Slot '${name}' is not declared by component '${node.type}'` });
      validateChildren(children, registry, slotPath, issues);
      continue;
    }
    if (slot.minChildren !== undefined && children.length < slot.minChildren) {
      issues.push({ path: slotPath, message: `Slot '${name}' requires at least ${slot.minChildren} child(ren)` });
    }
    if (slot.maxChildren !== undefined && children.length > slot.maxChildren) {
      issues.push({ path: slotPath, message: `Slot '${name}' allows at most ${slot.maxChildren} child(ren)` });
    }
    validateChildren(children, registry, slotPath, issues, slot);
  }

  for (const slot of slots) {
    if (Object.hasOwn(node.slots ?? {}, slot.name)) continue;
    const count = 0;
    if (slot.minChildren !== undefined && count < slot.minChildren) {
      issues.push({ path: `${path}.slots.${slot.name}`, message: `Slot '${slot.name}' requires at least ${slot.minChildren} child(ren)` });
    }
  }

  return issues;
}

export function validatePageAgainstRegistry(root: PageNode, registry: ComponentRegistry): ValidationIssue[] {
  return validateTree(root, registry, "root");
}
