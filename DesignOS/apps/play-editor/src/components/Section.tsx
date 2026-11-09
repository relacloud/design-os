interface Props {
  children?: React.ReactNode;

  background?: string;
}

export function Section({
  children,
  background
}: Props) {
  return (
    <section
      style={{
        padding: 48,
        background
      }}
    >
      {children}
    </section>
  );
}