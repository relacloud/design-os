import type { ArrayFieldDefinition, FieldDefinition } from "../types/field";

function cloneSerializable<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => cloneSerializable(item)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, child]) => [key, cloneSerializable(child)]),
    ) as T;
  }
  return value;
}

export function createFieldDefaultValue(field: FieldDefinition): unknown {
  if (field.defaultValue !== undefined) return cloneSerializable(field.defaultValue);

  switch (field.type) {
    case "text":
    case "textarea":
    case "color":
    case "image":
    case "richText":
      return "";
    case "number":
      return field.min ?? 0;
    case "boolean":
      return false;
    case "select":
    case "radio":
      return field.options[0]?.value ?? "";
    case "checkbox":
    case "array":
    case "slot":
      return [];
    case "object":
      return Object.fromEntries(field.fields.map((nested) => [nested.name, createFieldDefaultValue(nested)]));
    case "custom":
      return null;
  }
}

export function createArrayItemDefaultValue(field: ArrayFieldDefinition): unknown {
  return field.defaultItem === undefined
    ? createFieldDefaultValue(field.item)
    : cloneSerializable(field.defaultItem);
}
