interface Props { title?: string; subtitle?: string; }
export default function Hero(props: Props) {
  return <section style={{ padding: "80px 24px", textAlign: "center" }}><h1>{props.title || "Welcome to Design OS"}</h1>{props.subtitle && <p>{props.subtitle}</p>}</section>;
}
