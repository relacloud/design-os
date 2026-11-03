interface Props {
  children?: React.ReactNode;
}

export function Grid({
  children
}: Props) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(3,1fr)",
        gap: 24
      }}
    >
      {children}
    </div>
  );
}