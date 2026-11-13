interface Props { src?: string; alt?: string; }
export default function Image(props: Props) {
  return <div className="image-frame">{props.src ? <img src={props.src} alt={props.alt || ""} style={{ maxWidth: "100%" }} /> : <div className="image-placeholder" role="img" aria-label={props.alt || "Image placeholder"} />}</div>;
}
