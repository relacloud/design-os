import {
  FieldDefinition
} from "../types/field";

export function groupFields(
  fields: FieldDefinition[]
) {
  return fields.reduce(
    (groups, field) => {

      const group =
        field.group ??
        "General";

      if (
        !groups[group]
      ) {
        groups[group] = [];
      }

      groups[group].push(
        field
      );

      return groups;

    },

    {} as Record<
      string,
      FieldDefinition[]
    >
  );
}