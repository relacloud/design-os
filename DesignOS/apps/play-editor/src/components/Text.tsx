interface Props {
  content: string;
}

export function Text({
  content
}: Props) {
  return <p>{content}</p>;
}