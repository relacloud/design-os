interface Props {
  title: string;

  description: string;
}

export function FeatureItem({
  title,
  description
}: Props) {
  return (
    <div>
      <h4>{title}</h4>

      <p>{description}</p>
    </div>
  );
}