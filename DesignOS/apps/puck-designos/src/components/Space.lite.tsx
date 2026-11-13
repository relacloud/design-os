interface Props { size?: string; directions?: string; }
export default function Space(props: Props) {
  return <div className={`puck-space puck-space-${props.directions || "vertical"}`} style={{ [props.directions === "horizontal" ? "width" : "height"]: props.size || "24px" }} />;
}
