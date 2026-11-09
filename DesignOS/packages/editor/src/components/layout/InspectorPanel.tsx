interface Props {
  children: React.ReactNode;
}

export function InspectorPanel({
  children
}: Props) {
  return (
    <aside
      style={{
        width: 320,
        borderLeft:
          "1px solid #e5e7eb",
        overflow: "auto",
        background: "#ffffff"
      }}
    >
      {children}
    </aside>
  );
}