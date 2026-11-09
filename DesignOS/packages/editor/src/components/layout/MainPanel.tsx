interface Props {
  children: React.ReactNode;
}

export function MainPanel({
  children
}: Props) {
  return (
    <main
      style={{
        flex: 1,
        overflow: "auto",
        background:
          "#f8fafc"
      }}
    >
      {children}
    </main>
  );
}