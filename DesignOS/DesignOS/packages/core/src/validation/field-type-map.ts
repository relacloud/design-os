import { FieldType } from "../types/field";

export function isValidFieldType(
  type: FieldType,
  value: unknown
): boolean {

  switch (type) {

    case "text":
    case "textarea":
    case "color":
    case "image":
      return typeof value === "string";

    case "number":
      return typeof value === "number";

    case "boolean":
      return typeof value === "boolean";

    case "select":
      return typeof value === "string";

    default:
      return true;
  }
}