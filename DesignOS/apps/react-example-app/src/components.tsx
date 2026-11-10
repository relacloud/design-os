import type { ComponentMap } from "@designos/renderer-react";
import type { ReactNode } from "react";

type Feature = { icon: string; title: string; description: string };
type PageProps = { children?: ReactNode };
type NavbarProps = { logo?: string; links?: string[]; ctaText?: string };
type HeroProps = { badge?: string; headline?: string; subheadline?: string; primaryCta?: string; secondaryCta?: string };
type FeaturesProps = { label?: string; title?: string; subtitle?: string; items?: Feature[] };
type CtaProps = { headline?: string; subheadline?: string; buttonText?: string };
type FooterProps = { logo?: string; copyright?: string; links?: string[] };

function Page({ children }: PageProps) {
  return <main className="page-shell">{children}</main>;
}

function Navbar({ logo = "OpenPage", links = [], ctaText = "Get Started" }: NavbarProps) {
  return (
    <header className="site-nav wrap">
      <a className="brand" href="#top" aria-label={`${logo} home`}><span className="brand-mark">O</span>{logo}</a>
      <nav aria-label="Main navigation" className="nav-links">
        {links.map((link) => <a key={link} href={`#${link.toLowerCase()}`}>{link}</a>)}
      </nav>
      <a className="nav-cta" href="#cta">{ctaText}<span aria-hidden="true">↗</span></a>
    </header>
  );
}

function Hero({ badge, headline, subheadline, primaryCta, secondaryCta }: HeroProps) {
  return (
    <section className="hero wrap" id="top">
      <div className="hero-glow" aria-hidden="true" />
      {badge && <p className="badge"><span />{badge}</p>}
      <h1>{headline}</h1>
      <p className="hero-copy">{subheadline}</p>
      <div className="hero-actions">
        <a className="button button-primary" href="#features">{primaryCta}<span aria-hidden="true">→</span></a>
        <a className="button button-secondary" href="#features">{secondaryCta}</a>
      </div>
      <div className="hero-caption"><span className="caption-line" />One page model. Multiple runtimes.</div>
    </section>
  );
}

function Features({ label, title, subtitle, items = [] }: FeaturesProps) {
  return (
    <section className="features wrap" id="features">
      <div className="section-heading">
        <p className="eyebrow">{label}</p>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      <div className="feature-grid">
        {items.map((item, index) => (
          <article className="feature-card" key={item.title}>
            <div className="feature-top"><span className="feature-index">0{index + 1}</span><span className="feature-icon">{item.icon}</span></div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function CallToAction({ headline, subheadline, buttonText }: CtaProps) {
  return (
    <section className="cta wrap" id="cta">
      <div><p className="eyebrow">Your next page starts here</p><h2>{headline}</h2><p>{subheadline}</p></div>
      <a className="button button-primary" href="#top">{buttonText}<span aria-hidden="true">→</span></a>
    </section>
  );
}

function Footer({ logo = "OpenPage", copyright, links = [] }: FooterProps) {
  return (
    <footer className="site-footer wrap">
      <a className="brand" href="#top"><span className="brand-mark">O</span>{logo}</a>
      <p>{copyright}</p>
      <nav aria-label="Footer navigation">{links.map((link) => <a key={link} href="#top">{link}</a>)}</nav>
    </footer>
  );
}

export const reactComponents: ComponentMap = {
  Page,
  navbar: Navbar,
  hero: Hero,
  features: Features,
  cta: CallToAction,
  footer: Footer,
};
