import {
  ArrayFieldDefinition
} from "@designos/core";

import {
  FieldRenderer
} from "./FieldRenderer";

interface Props {
  field: ArrayFieldDefinition;

  value: unknown[];

  onChange(
    value: unknown[]
  ): void;
}

export function ArrayFieldRenderer({
  field,
  value,
  onChange
}: Props) {

  const items =
    Array.isArray(
      value
    )
      ? value
      : [];

  return (
    <div>

      {items.map(
        (
          item,
          index
        ) => (
          <div
            key={index}
            style={{
              padding: 12,

              border:
                "1px solid #e5e7eb",

              marginBottom:
                8,

              borderRadius:
                6
            }}
          >
            <FieldRenderer
              field={
                field.item
              }
              value={item}
              onChange={
                newValue =>
                  onChange(
                    items.map(
                      (
                        current,
                        currentIndex
                      ) =>
                        currentIndex ===
                        index
                          ? newValue
                          : current
                    )
                  )
              }
            />

            <button
              type="button"
              onClick={() =>
                onChange(
                  items.filter(
                    (
                      _,
                      currentIndex
                    ) =>
                      currentIndex !==
                      index
                  )
                )
              }
            >
              Remove
            </button>

          </div>
        )
      )}

      <button
        type="button"
        onClick={() =>
          onChange([
            ...items
          ])
        }
      >
        Add Item
      </button>

    </div>
  );
}