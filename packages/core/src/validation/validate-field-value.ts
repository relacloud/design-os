import type { FieldDefinition } from "../types/field";

export function validateFieldValue(
  field: FieldDefinition,
  value: unknown,
  path = "",
): string[] {
  const errors: string[] = [];
  const add = (message: string, errorPath = path) => errors.push(errorPath ? `${errorPath}: ${message}` : message);

  if (value === undefined || value === null || (field.required && value === "")) {
    if (field.required) add("Required");
    return errors;
  }

  switch (field.type) {
    case "text":
    case "textarea":
    case "color":
    case "image":
    case "richText":
      if (typeof value !== "string") add("Must be a string");
      break;

    case "number":
      if (typeof value !== "number" || !Number.isFinite(value)) {
        add("Must be a finite number");
      } else {
        if (field.min !== undefined && value < field.min) add(`Must be at least ${field.min}`);
        if (field.max !== undefined && value > field.max) add(`Must be at most ${field.max}`);
      }
      break;

    case "boolean":
      if (typeof value !== "boolean") add("Must be a boolean");
      break;

    case "select":
    case "radio":
      if (!field.options.some((option) => option.value === value)) add("Must match an available option");
      break;

    case "checkbox":
      if (!Array.isArray(value)) {
        add("Must be an array");
      } else {
        value.forEach((item, index) => {
          if (!field.options.some((option) => option.value === item)) add("Invalid option", `${path || field.name}[${index}]`);
        });
      }
      break;

    case "object":
      if (typeof value !== "object" || Array.isArray(value)) {
        add("Must be an object");
      } else {
        const record = value as Record<string, unknown>;
        for (const nestedField of field.fields) {
          errors.push(...validateFieldValue(nestedField, record[nestedField.name], `${path ? `${path}.` : ""}${nestedField.name}`));
        }
      }
      break;

    case "array":
      if (!Array.isArray(value)) {
        add("Must be an array");
      } else {
        if (field.minItems !== undefined && value.length < field.minItems) add(`Must contain at least ${field.minItems} item(s)`, path || field.name);
        if (field.maxItems !== undefined && value.length > field.maxItems) add(`Must contain at most ${field.maxItems} item(s)`, path || field.name);
        value.forEach((item, index) => {
          errors.push(...validateFieldValue(field.item, item, `${path || field.name}[${index}]`));
        });
      }
      break;

    case "slot":
      if (!Array.isArray(value)) {
        add("Must be a slot array");
      }
      break;

    case "custom":
      break;
  }

  return errors;
}
