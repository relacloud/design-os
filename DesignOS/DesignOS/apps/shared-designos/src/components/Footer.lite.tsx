interface FooterProps { variant?: string; logo?: string; copyright?: string; links?: string[]; }
export default function Footer(props: FooterProps) {
  return <footer className={`site-footer wrap footer-${props.variant || "simple"}`}><a className="brand" href="#top" aria-label={`${props.logo || "OpenPage"} home`}><span className="brand-mark" aria-hidden="true">O</span>{props.logo || "OpenPage"}</a><p>{props.copyright || "2026 OpenPage. All rights reserved."}</p><nav aria-label="Footer navigation">{props.links?.map((link, index) => <a key={link || `footer-link-${index}`} href={`#${link.toLowerCase().replace(/\s+/g, "-")}`}>{link}</a>)}</nav></footer>;
}
