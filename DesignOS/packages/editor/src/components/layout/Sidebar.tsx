import { useState } from "react";

interface Props {
  components: React.ReactNode;

  layers: React.ReactNode;
}

type Tab =
  | "layers"
  | "components";

export function Sidebar({
  components,
  layers
}: Props) {

  const [tab, setTab] =
    useState<Tab>(
      "layers"
    );

  return (
    <aside
      style={{
        width: 280,

        height: "100%",

        display: "flex",

        flexDirection:
          "column",

        borderRight:
          "1px solid #e5e7eb",

        background:
          "#ffffff"
      }}
    >

      <div
        style={{
          display: "flex",

          borderBottom:
            "1px solid #e5e7eb"
        }}
      >
        <button
          style={{
            flex: 1,

            padding: 12,

            border: "none",

            cursor:
              "pointer",

            background:
              tab ===
              "layers"
                ? "#f3f4f6"
                : "transparent"
          }}
          onClick={() =>
            setTab(
              "layers"
            )
          }
        >
          Layers
        </button>

        <button
          style={{
            flex: 1,

            padding: 12,

            border: "none",

            cursor:
              "pointer",

            background:
              tab ===
              "components"
                ? "#f3f4f6"
                : "transparent"
          }}
          onClick={() =>
            setTab(
              "components"
            )
          }
        >
          Components
        </button>
      </div>

      <div
        style={{
          flex: 1,

          overflow:
            "auto"
        }}
      >
        {tab ===
        "layers"
          ? layers
          : components}
      </div>

    </aside>
  );
}