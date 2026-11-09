import { ComponentRegistry, type FieldDefinition } from "@designos/core";
import { blockMetadata } from "./openpage/block-metadata";
import { openPageFieldSchemas } from "./openpage/field-schemas";

function scalarFieldFor(name: string, value: unknown): FieldDefinition {
  if (typeof value === "boolean") return { name, label: name, type: "boolean", defaultValue: value };
  if (typeof value === "number") return { name, label: name, type: "number", defaultValue: value };
  if (typeof value !== "string") {
    throw new Error(`OpenPage field '${name}' requires an explicit schema for non-scalar defaults`);
  }
  if (/^(src|image|avatar|logoImage)$/i.test(name)) return { name, label: name, type: "image", defaultValue: value };
  if (/(body|description|subtitle|subheadline|copyright)/i.test(name)) {
    return { name, label: name, type: "textarea", defaultValue: value };
  }
  return { name, label: name, type: "text", defaultValue: value };
}

export function createOpenPageRegistry(): ComponentRegistry {
  const registry = new ComponentRegistry();

  for (const meta of blockMetadata) {
    const explicitFields = openPageFieldSchemas[meta.type] ?? [];
    const explicitByName = new Map(explicitFields.map((field) => [field.name, field]));
    const defaultPropNames = new Set(Object.keys(meta.defaultProps));
    const propFields = Object.entries(meta.defaultProps).map(([name, value]) =>
      explicitByName.get(name) ?? scalarFieldFor(name, value),
    );
    const additionalExplicitFields = explicitFields.filter((field) => !defaultPropNames.has(field.name));

    registry.register({
      type: meta.type,
      displayName: meta.label,
      category: meta.category,
      capabilities: { canHaveChildren: false, draggable: true, duplicatable: true, deletable: true },
      fields: [
        {
          name: "variant",
          label: "Variant",
          type: "select",
          defaultValue: meta.variants[0],
          options: meta.variants.map((variant) => ({ label: variant, value: variant })),
        },
        ...propFields,
        ...additionalExplicitFields,
      ],
    });
  }

  return registry;
}

const registry = createOpenPageRegistry();
export default registry;
