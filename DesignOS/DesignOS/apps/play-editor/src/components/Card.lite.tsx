interface Props { title: string; description: string; }
export default function Card(props: Props) { return <div style={{ padding: 16, border: "1px solid #ddd" }}><h3>{props.title}</h3><p>{props.description}</p></div>; }
