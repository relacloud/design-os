import type { ComponentManifest } from "../types/component";
import type { ValidationResult } from "./types";

export function validateComponentManifest(manifest: ComponentManifest): ValidationResult {
  const issues: Array<{ path: string; message: string }> = [];

  if (!manifest.type?.trim()) {
    issues.push({ path: "type", message: "Component type is required" });
  }
  if (!manifest.displayName?.trim()) {
    issues.push({ path: "displayName", message: "Display name is required" });
  }

  const fieldNames = new Set<string>();
  for (const field of manifest.fields) {
    if (fieldNames.has(field.name)) {
      issues.push({ path: `field.${field.name}`, message: "Duplicate field name" });
    }
    fieldNames.add(field.name);
  }

  const slotNames = new Set<string>();
  for (const slot of manifest.slots ?? []) {
    const path = `slots.${slot.name || "<empty>"}`;
    if (!slot.name.trim()) {
      issues.push({ path, message: "Slot name is required" });
    }
    if (!slot.label.trim()) {
      issues.push({ path: `${path}.label`, message: "Slot label is required" });
    }
    if (slotNames.has(slot.name)) {
      issues.push({ path, message: "Duplicate slot name" });
    }
    slotNames.add(slot.name);

    if (slot.minChildren !== undefined && slot.maxChildren !== undefined && slot.minChildren > slot.maxChildren) {
      issues.push({ path, message: "minChildren cannot exceed maxChildren" });
    }

    const disallowed = new Set(slot.disallowedComponents ?? []);
    for (const type of slot.allowedComponents ?? []) {
      if (disallowed.has(type)) {
        issues.push({ path, message: `Component '${type}' cannot be both allowed and disallowed` });
      }
    }

    const defaultChildren = slot.defaultChildren ?? [];
    if (slot.minChildren !== undefined && defaultChildren.length < slot.minChildren) {
      issues.push({ path, message: "Default content does not meet minChildren" });
    }
    if (slot.maxChildren !== undefined && defaultChildren.length > slot.maxChildren) {
      issues.push({ path, message: "Default content exceeds maxChildren" });
    }
    for (const child of defaultChildren) {
      if (slot.allowedComponents && !slot.allowedComponents.includes(child.type)) {
        issues.push({ path, message: `Default component '${child.type}' is not allowed` });
      }
      if (disallowed.has(child.type)) {
        issues.push({ path, message: `Default component '${child.type}' is disallowed` });
      }
    }
  }

  return { valid: issues.length === 0, issues };
}
