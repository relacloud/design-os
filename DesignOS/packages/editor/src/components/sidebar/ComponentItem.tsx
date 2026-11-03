import {
  ComponentManifest
} from "@designos/core";

interface Props {
  manifest:
    ComponentManifest;

  onAdd(): void;
}

export function ComponentItem({
  manifest,
  onAdd
}: Props) {
  return (
    <button
      onClick={onAdd}
      style={{
        width: "100%",

        textAlign: "left",

        padding: 12,

        marginBottom: 8,

        border:
          "1px solid #e5e7eb",

        borderRadius: 6,

        background:
          "#ffffff",

        cursor: "pointer"
      }}
    >
      <div>
        {
          manifest.displayName
        }
      </div>

      {manifest.category && (
        <small>
          {
            manifest.category
          }
        </small>
      )}
    </button>
  );
}