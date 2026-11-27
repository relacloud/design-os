interface HeroProps {
  title: string;
  description?: string;
}

export default function Hero(props: HeroProps) {
  return (
    <section>
      <h1>{props.title}</h1>
      {props.description ? <p>{props.description}</p> : null}
    </section>
  );
}
