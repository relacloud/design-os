import {
  FieldDefinition
} from "@designos/core";

import {
  ObjectFieldRenderer
} from "./ObjectFieldRenderer";

import {
  ArrayFieldRenderer
} from "./ArrayFieldRenderer";

import {
  SlotFieldRenderer
} from "./SlotFieldRenderer";

interface Props {
  field: FieldDefinition;

  value: unknown;

  onChange(
    value: unknown
  ): void;
}

export function FieldRenderer({
  field,
  value,
  onChange
}: Props) {

  switch (field.type) {

    case "text":

      return (
        <input
          type="text"
          value={String(value ?? "")}
          placeholder={
            field.placeholder
          }
          onChange={(e) =>
            onChange(
              e.target.value
            )
          }
        />
      );

    case "textarea":

      return (
        <textarea
          value={String(value ?? "")}
          placeholder={
            field.placeholder
          }
          onChange={(e) =>
            onChange(
              e.target.value
            )
          }
        />
      );

    case "number":

      return (
        <input
          type="number"
          value={
            typeof value ===
            "number"
              ? value
              : 0
          }
          min={field.min}
          max={field.max}
          step={field.step}
          onChange={(e) =>
            onChange(
              Number(
                e.target.value
              )
            )
          }
        />
      );

    case "boolean":

      return (
        <input
          type="checkbox"
          checked={Boolean(
            value
          )}
          onChange={(e) =>
            onChange(
              e.target.checked
            )
          }
        />
      );

    case "color":

      return (
        <input
          type="color"
          value={String(
            value ??
              "#000000"
          )}
          onChange={(e) =>
            onChange(
              e.target.value
            )
          }
        />
      );

    case "select":

      return (
        <select
          value={String(
            value ?? ""
          )}
          onChange={(e) =>
            onChange(
              e.target.value
            )
          }
        >
          {field.options.map(
            (option) => (
              <option
                key={String(
                  option.value
                )}
                value={String(
                  option.value
                )}
              >
                {option.label}
              </option>
            )
          )}
        </select>
      );

    case "radio":

      return (
        <div>
          {field.options.map(
            (option) => (
              <label
                key={String(
                  option.value
                )}
                style={{
                  display:
                    "block"
                }}
              >
                <input
                  type="radio"
                  checked={
                    value ===
                    option.value
                  }
                  onChange={() =>
                    onChange(
                      option.value
                    )
                  }
                />

                {" "}

                {option.label}
              </label>
            )
          )}
        </div>
      );

    case "checkbox":

      return (
        <div>
          {field.options.map(
            (option) => {

              const values =
                Array.isArray(
                  value
                )
                  ? value
                  : [];

              const checked =
                values.includes(
                  option.value
                );

              return (
                <label
                  key={String(
                    option.value
                  )}
                  style={{
                    display:
                      "block"
                  }}
                >
                  <input
                    type="checkbox"
                    checked={
                      checked
                    }
                    onChange={(
                      e
                    ) => {

                      if (
                        e.target
                          .checked
                      ) {

                        onChange([
                          ...values,
                          option.value
                        ]);

                      } else {

                        onChange(
                          values.filter(
                            (
                              item
                            ) =>
                              item !==
                              option.value
                          )
                        );

                      }

                    }}
                  />

                  {" "}

                  {option.label}
                </label>
              );
            }
          )}
        </div>
      );

    case "image":

      return (
        <input
          type="text"
          placeholder="Image URL"
          value={String(
            value ?? ""
          )}
          onChange={(e) =>
            onChange(
              e.target.value
            )
          }
        />
      );

    case "richText":

      return (
        <textarea
          rows={8}
          value={String(
            value ?? ""
          )}
          onChange={(e) =>
            onChange(
              e.target.value
            )
          }
        />
      );

    case "object":

      return (
        <ObjectFieldRenderer
          field={field}
          value={
            (value ??
              {}) as Record<
              string,
              unknown
            >
          }
          onChange={
            onChange
          }
        />
      );

    case "array":

      return (
        <ArrayFieldRenderer
          field={field}
          value={
            Array.isArray(
              value
            )
              ? value
              : []
          }
          onChange={
            onChange
          }
        />
      );

    case "slot":

      return (
        <SlotFieldRenderer
          field={field}
        />
      );

    case "custom":

      return (
        <div
          style={{
            padding: 8,
            border:
              "1px dashed #ccc"
          }}
        >
          Custom renderer
          required
        </div>
      );

    default:

      return null;
  }
}