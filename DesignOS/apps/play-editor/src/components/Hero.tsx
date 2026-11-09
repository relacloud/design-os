interface HeroProps {
  title: string;
  subtitle?: string;
}

export function Hero({
  title,
  subtitle
}: HeroProps) {
  return (
    <section
      style={{
        padding: "80px 24px",
        textAlign: "center"
      }}
    >
      <h1>{title}</h1>

      {subtitle && (
        <p>{subtitle}</p>
      )}
    </section>
  );
}