interface Props {
  text: string;
}

export function Heading({
  text
}: Props) {
  return <h2>{text}</h2>;
}