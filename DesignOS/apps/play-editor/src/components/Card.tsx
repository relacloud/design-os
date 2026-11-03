interface Props {
  title: string;

  description: string;
}

export function Card({
  title,
  description
}: Props) {
  return (
    <div
      style={{
        padding: 16,
        border:
          "1px solid #ddd"
      }}
    >
      <h3>{title}</h3>

      <p>
        {description}
      </p>
    </div>
  );
}