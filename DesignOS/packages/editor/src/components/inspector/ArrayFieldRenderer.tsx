import { createArrayItemDefaultValue, type ArrayFieldDefinition } from "@designos/core";
import { FieldRenderer } from "./FieldRenderer";

interface Props {
  field: ArrayFieldDefinition;
  value: unknown[];
  onChange(value: unknown[]): void;
}

export function ArrayFieldRenderer({ field, value, onChange }: Props) {
  const items = Array.isArray(value) ? value : [];
  const canAdd = field.maxItems === undefined || items.length < field.maxItems;
  const canRemove = field.minItems === undefined || items.length > field.minItems;

  return (
    <div>
      {items.map((item, index) => (
        <div
          key={index}
          style={{ padding: 12, border: "1px solid #e5e7eb", marginBottom: 8, borderRadius: 6 }}
        >
          <div style={{ marginBottom: 8, fontWeight: 600 }}>
            {field.item.label} {index + 1}
          </div>
          <FieldRenderer
            field={field.item}
            value={item}
            onChange={(newValue) =>
              onChange(items.map((current, currentIndex) => currentIndex === index ? newValue : current))
            }
          />
          <button
            type="button"
            aria-label={`Remove ${field.item.label} ${index + 1}`}
            disabled={!canRemove}
            onClick={() => onChange(items.filter((_, currentIndex) => currentIndex !== index))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        aria-label={`Add ${field.item.label}`}
        disabled={!canAdd}
        onClick={() => onChange([...items, createArrayItemDefaultValue(field)])}
      >
        Add {field.item.label}
      </button>
    </div>
  );
}
