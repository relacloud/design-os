interface Props { }
export default function Stack(_props: Props) { return <div style={{ display: "flex", flexDirection: "column", gap: 16 }}><Slot /></div>; }
