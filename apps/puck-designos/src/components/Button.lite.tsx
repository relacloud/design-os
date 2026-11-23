interface Props { label?: string; href?: string; variant?: string; }
export default function Button(props: Props) { return <a className={`puck-button puck-button-${props.variant || "primary"}`} href={props.href || "#"}>{props.label}</a>; }
