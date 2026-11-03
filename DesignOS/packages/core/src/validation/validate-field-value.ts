import { FieldDefinition } from "../types/field";

export function validateFieldValue(
  field: FieldDefinition,
  value: unknown
): string[] {

  const errors: string[] = [];

  if (
    value === undefined ||
    value === null
  ) {
    return errors;
  }

  switch (
    field.type
  ) {

    case "text":
    case "textarea":
    case "color":
    case "image":
    case "richText":

      if (
        typeof value !==
        "string"
      ) {
        errors.push(
          "Must be a string"
        );
      }

      break;

    case "number":

      if (
        typeof value !==
        "number"
      ) {
        errors.push(
          "Must be a number"
        );
      }

      break;

    case "boolean":

      if (
        typeof value !==
        "boolean"
      ) {
        errors.push(
          "Must be a boolean"
        );
      }

      break;

    case "select":
    case "radio":

      if (
        typeof value !==
          "string" &&
        typeof value !==
          "number" &&
        typeof value !==
          "boolean"
      ) {
        errors.push(
          "Invalid option"
        );
      }

      break;

    case "checkbox":

      if (
        !Array.isArray(value)
      ) {
        errors.push(
          "Must be an array"
        );
      }

      break;

    case "object":

      if (
        typeof value !==
          "object" ||
        value === null ||
        Array.isArray(value)
      ) {
        errors.push(
          "Must be an object"
        );
      }

      break;

    case "array":

      if (
        !Array.isArray(value)
      ) {
        errors.push(
          "Must be an array"
        );
      }

      break;

    case "slot":

      if (
        !Array.isArray(value)
      ) {
        errors.push(
          "Must be a slot array"
        );
      }

      break;

    case "custom":

      break;
  }

  return errors;
}