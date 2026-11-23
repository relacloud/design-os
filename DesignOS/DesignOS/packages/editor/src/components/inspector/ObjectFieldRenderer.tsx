import {
  ObjectFieldDefinition,
  FieldDefinition
} from "@designos/core";

import {
  FieldRenderer
} from "./FieldRenderer";

interface Props {
  field: ObjectFieldDefinition;

  value: Record<
    string,
    unknown
  >;

  onChange(
    value: Record<
      string,
      unknown
    >
  ): void;
}

export function ObjectFieldRenderer({
  field,
  value,
  onChange
}: Props) {

  const currentValue =
    value ?? {};

  return (
    <div
      style={{
        padding: 12,

        border:
          "1px solid #e5e7eb",

        borderRadius: 6
      }}
    >
      {field.fields.map(
        (
          subField:
            FieldDefinition
        ) => {

          const fieldValue =
            currentValue[
              subField.name
            ];

          return (
            <div
              key={
                subField.name
              }
              style={{
                marginBottom: 12
              }}
            >
              <label
                style={{
                  display:
                    "block",

                  marginBottom:
                    6,

                  fontWeight:
                    600
                }}
              >
                {
                  subField.label
                }
              </label>

              <FieldRenderer
                field={
                  subField
                }
                value={
                  fieldValue
                }
                onChange={
                  (
                    newValue
                  ) =>
                    onChange(
                      {
                        ...currentValue,

                        [
                          subField
                            .name
                        ]:
                          newValue
                      }
                    )
                }
              />
            </div>
          );
        }
      )}
    </div>
  );
}