interface NavbarProps { logo?: string; links?: string[]; ctaText?: string; }
export default function Navbar({ logo = "OpenPage", links = [], ctaText = "Get Started" }: NavbarProps) {
  return <header className="site-nav wrap"><a className="brand" href="#top" aria-label={logo + " home"}><span className="brand-mark">O</span>{logo}</a><nav aria-label="Main navigation" className="nav-links">{links.map((link) => <a key={link} href={"#" + link.toLowerCase()}>{link}</a>)}</nav><a className="nav-cta" href="#cta">{ctaText}<span aria-hidden="true">↗</span></a></header>;
}
