type Props = {
  variant?: string;
  logo?: string;
  links?: string[];
  copyright?: string;
};

export default function Footer(props: Props) {
  return (
    <div className="scroll-revealed" data-openpage-block-wrapper="true" style={{ display: "contents" }}>
      <footer className={props.variant === "minimal" ? "px-6 @md:px-10 py-6" : "border-t border-border-subtle px-6 @md:px-10 py-9 @md:py-11"}>
        <div className="flex flex-col @md:flex-row @md:items-center @md:justify-between gap-5 max-w-6xl mx-auto">
          <a href="/" className="font-semibold tracking-tight text-text-0">{props.logo || "Brand"}</a>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-text-2" aria-label="Footer links">
            {props.links?.map((link, index) => <span key={`${link}-${index}`}>{link}</span>)}
          </nav>
          {props.copyright ? <small className="max-w-xs text-xs leading-relaxed text-text-3">{props.copyright}</small> : null}
        </div>
      </footer>
    </div>
  );
}
