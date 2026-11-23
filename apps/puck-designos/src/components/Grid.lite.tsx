interface Props { numColumns?: number; gap?: number; children?: unknown; }
export default function Grid(props: Props) { return <section className="puck-section" style={{ maxWidth: "1160px" }}><div className="puck-grid" style={{ gridTemplateColumns: `repeat(${props.numColumns ?? 3}, minmax(0, 1fr))`, gap: props.gap ?? 24 }}><Slot /></div></section>; }
