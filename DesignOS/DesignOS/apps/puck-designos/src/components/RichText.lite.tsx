interface Props { richtext?: string; }
export default function RichText(props: Props) { return <section className="puck-section" style={{ maxWidth: "1160px" }}><div className="puck-richtext" innerHTML={props.richtext} /></section>; }
