interface Props { items?: Array<{title?: string; description?: string}>; }
export default function Stats(props: Props) { return <section className="puck-section" style={{ maxWidth: "916px" }}><div className="puck-stats"><For each={props.items || []}>{(item, index) => <div className="puck-stat" key={index}><span>{item.title}</span><strong>{item.description}</strong></div>}</For></div></section>; }
