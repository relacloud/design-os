import { ComponentRegistry } from "@designos/core";
import { blockMetadata } from "./openpage/block-metadata";

function fieldType(value: unknown): string {
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return "number";
  if (Array.isArray(value)) return "array";
  if (value && typeof value === "object") return "object";
  if (typeof value === "string" && /body|description|subtitle|subheadline|copyright/i.test(String(value))) return "textarea";
  return "text";
}

function fieldFor(name: string, value: unknown) {
  const type = fieldType(value);
  if (type === "array") {
    const sample = Array.isArray(value) ? value[0] : undefined;
    return { name, label: name, type: "array", defaultValue: value, item: { name: "item", label: "Item", type: fieldType(sample) } };
  }
  if (type === "object") {
    return { name, label: name, type: "object", defaultValue: value, fields: Object.entries(value as Record<string, unknown>).map(([key, nested]) => ({ name: key, label: key, type: fieldType(nested), defaultValue: nested })) };
  }
  return { name, label: name, type, defaultValue: value };
}

const registry = new ComponentRegistry();

for (const meta of blockMetadata) {
  registry.register({
    type: meta.type,
    displayName: meta.label,
    category: meta.category,
    capabilities: { canHaveChildren: false, draggable: true, duplicatable: true, deletable: true },
    fields: [
      { name: "variant", label: "Variant", type: "select", defaultValue: meta.variants[0], options: meta.variants.map((variant) => ({ label: variant, value: variant })) },
      ...Object.entries(meta.defaultProps).map(([name, value]) => fieldFor(name, value)),
    ] as any,
  });
}

export default registry;
