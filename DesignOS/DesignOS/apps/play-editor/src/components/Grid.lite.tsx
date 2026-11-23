interface Props { }
export default function Grid(_props: Props) { return <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}><Slot /></div>; }
