interface Props { }
export default function Container(_props: Props) { return <div style={{ maxWidth: 1200, margin: "0 auto" }}><Slot /></div>; }
