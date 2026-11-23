type Props = {
  variant?: string;
  logo?: string;
  links?: string[];
  ctaText?: string;
};

export default function Navbar(props: Props) {
  return (
    <div className="scroll-revealed" data-openpage-block-wrapper="true" style={{ display: "contents" }}>
      <section className="px-6 @md:px-10 py-3">
        <nav className="flex items-center justify-between max-w-6xl mx-auto">
          <a href="/" className="font-semibold tracking-tight text-text-0">{props.logo || "Brand"}</a>
          <div className="hidden @lg:flex items-center gap-7">
            {props.links?.map((link, index) => (
              <a key={`${link}-${index}`} href={link === "Home" ? "/" : `/${link.toLowerCase()}`} className="text-sm text-text-2 hover:text-text-0 transition-colors">{link}</a>
            ))}
          </div>
          {props.ctaText ? (
            <a href="/pricing" className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-green text-black text-sm font-semibold hover:bg-green-dim transition-colors">
              {props.ctaText}
            </a>
          ) : null}
        </nav>
      </section>
    </div>
  );
}
