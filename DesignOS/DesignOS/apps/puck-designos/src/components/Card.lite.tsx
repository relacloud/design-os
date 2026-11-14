interface Props { title?: string; description?: string; icon?: string; mode?: string; }
export default function Card(props: Props) { return <article className={`puck-card puck-card-${props.mode || "flat"}`}><div className="puck-card-icon">{props.icon || "✦"}</div><h3>{props.title}</h3><p>{props.description}</p></article>; }
