import {
  SlotFieldDefinition
} from "@designos/core";

interface Props {
  field: SlotFieldDefinition;
}

export function SlotFieldRenderer({
  field
}: Props) {

  return (
    <div
      style={{
        padding: 12,

        border:
          "1px dashed #ccc",

        borderRadius: 6,

        background:
          "#f8fafc"
      }}
    >
      Slot content is
      managed from the
      canvas.
    </div>
  );
}