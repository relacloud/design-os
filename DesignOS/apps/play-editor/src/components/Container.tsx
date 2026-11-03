interface Props {
  children?: React.ReactNode;
}

export function Container({
  children
}: Props) {
  return (
    <div
      style={{
        maxWidth: 1200,
        margin: "0 auto"
      }}
    >
      {children}
    </div>
  );
}