interface Props {
  children?: React.ReactNode;
}

export function Stack({
  children
}: Props) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection:
          "column",
        gap: 16
      }}
    >
      {children}
    </div>
  );
}