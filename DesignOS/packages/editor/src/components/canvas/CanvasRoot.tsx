interface Props {
  children:
    React.ReactNode;
}

export function CanvasRoot({
  children
}: Props) {
  return (
    <div
      style={{
        padding: 24,

        minHeight: "100%",

        background:
          "#f8fafc"
      }}
    >
      {children}
    </div>
  );
}