interface FooterProps { logo?: string; copyright?: string; links?: string[]; }
export default function Footer({ logo = "OpenPage", copyright = "2026 OpenPage. All rights reserved.", links = [] }: FooterProps) {
  return <footer className="site-footer wrap"><a className="brand" href="#top"><span className="brand-mark">O</span>{logo}</a><p>{copyright}</p><nav aria-label="Footer navigation">{links.map((link) => <a key={link} href="#top">{link}</a>)}</nav></footer>;
}
