import React from "react";

interface SelectableNodeProps {
  selected: boolean;

  label?: string;

  onSelect(): void;

  preview?: boolean;

  children: React.ReactNode;
}

export function SelectableNode({
  selected,
  label,
  onSelect,
  children,
  preview = false
}: SelectableNodeProps) {
  if (preview) return <>{children}</>;

  return (
    <div
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      style={{
        position: "relative",
        outline: selected
          ? "2px solid #3b82f6"
          : "2px solid transparent",
        borderRadius: 4,
        transition: "all 0.15s ease",
        cursor: "pointer"
      }}
    >
      {selected && (
        <div
          style={{
            position: "absolute",
            top: -24,
            left: 0,
            zIndex: 100,
            padding: "2px 8px",
            background: "#2563eb",
            color: "#ffffff",
            fontSize: 11,
            fontWeight: 500,
            borderRadius: 4,
            whiteSpace: "nowrap",
            pointerEvents: "none"
          }}
        >
          {label || "Selected"}
        </div>
      )}

      {children}
    </div>
  );
}
