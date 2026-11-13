interface NavbarProps { logo?: string; links?: string[]; ctaText?: string; }
export default function Navbar(props: NavbarProps) {
  return <header className="site-nav wrap"><a className="brand" href="#top" aria-label={`${props.logo || "OpenPage"} home`}><span className="brand-mark" aria-hidden="true">O</span>{props.logo || "OpenPage"}</a><nav aria-label="Main navigation" className="nav-links">{props.links?.map((link, index) => <a key={link || `nav-link-${index}`} href={`#${link.toLowerCase().replace(/\s+/g, "-")}`}>{link}</a>)}</nav><a className="nav-cta" href="#cta">{props.ctaText || "Get Started"}<span aria-hidden="true">↗</span></a></header>;
}
