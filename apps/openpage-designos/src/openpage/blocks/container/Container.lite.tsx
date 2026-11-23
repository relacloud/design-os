interface ContainerProps {
  maxWidth?: "narrow" | "wide" | "full";
  padding?: number;
  background?: string;
}

export default function Container(props: ContainerProps) {
  return (
    <section
      className="scroll-revealed"
      data-openpage-block-wrapper="true"
      style={{ width: "100%", padding: `${Number(props.padding) || 48}px 24px`, background: props.background || "transparent", boxSizing: "border-box" }}
    >
      <div style={{ width: "100%", maxWidth: props.maxWidth === "narrow" ? "720px" : props.maxWidth === "full" ? "100%" : "1120px", margin: "0 auto" }}>
        <Slot />
      </div>
    </section>
  );
}
