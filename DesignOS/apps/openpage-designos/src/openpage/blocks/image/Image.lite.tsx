type Props = Record<string, any>;
export default function Image(props: Props) {
 return <div className="scroll-revealed" data-openpage-block-wrapper="true" style={{ display: "contents" }}><section className={props.variant === "minimal" ? "px-6 py-6" : props.variant === "split" ? "px-6 @md:px-10 py-16 @md:py-24 flex flex-col @2xl:flex-row gap-10" : "px-6 @md:px-10 py-16 @md:py-20"}><div className="reveal-fade-up reveal-d1 text-center mb-10"><h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">{props.title || props.headline || props.logo || "Image"}</h2>{props.subtitle ? <p className="text-text-2 text-sm max-w-lg mx-auto">{props.subtitle}</p> : null}</div><div className="aspect-video bg-bg-3 rounded-lg"/></section></div>;
}
