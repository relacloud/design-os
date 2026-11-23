interface Props { text?: string; }
export default function Button(props: Props) { return <button type="button" style={{ padding: "12px 20px" }}>{props.text || "Click Me"}</button>; }
