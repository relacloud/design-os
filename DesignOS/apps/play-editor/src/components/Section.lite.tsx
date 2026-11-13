interface Props { background?: string; }
export default function Section(props: Props) { return <section style={{ padding: 48, background: props.background || "#ffffff" }}><Slot /></section>; }
