interface Props {
  sidebar: React.ReactNode;

  canvas: React.ReactNode;

  inspector: React.ReactNode;
}

export function EditorLayout({
  sidebar,
  canvas,
  inspector
}: Props) {
  return (
    <div
      style={{
        display: "flex",
        height:
          "calc(100vh - 56px)"
      }}
    >
      {sidebar}

      {canvas}

      {inspector}
    </div>
  );
}