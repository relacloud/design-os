import { createElement, type ElementType, type ReactNode } from "react";
import generatedComponents from "../../dist/designos/react/components";

type Props = Record<string, any> & { children?: ReactNode };

const Section = ({ children, maxWidth = "1160px", className = "" }: Props) => (
  <section className={`puck-section ${className}`} style={{ maxWidth }}>{children}</section>
);

export function Page({ children }: Props) {
  return <main className="puck-page">{children}</main>;
}

export function Heading({ text, align = "left", level = "2", size = "xxl" }: Props) {
  const Tag = (`h${Math.min(6, Math.max(1, Number(level) || 2))}`) as ElementType;
  return <Section>{createElement(Tag, { className: `puck-heading puck-heading-${size}`, style: { textAlign: align } }, text)}</Section>;
}

export function Text({ text, align = "left", size = "m", color = "default", maxWidth }: Props) {
  return <Section maxWidth={maxWidth}><p className={`puck-text puck-text-${size} puck-text-${color}`} style={{ textAlign: align, maxWidth }}>{text}</p></Section>;
}

export function RichText({ richtext }: Props) {
  return <Section><div className="puck-richtext" dangerouslySetInnerHTML={{ __html: richtext || "" }} /></Section>;
}

export function Button({ label, href = "#", variant = "primary" }: Props) {
  return <a className={`puck-button puck-button-${variant}`} href={href}>{label}</a>;
}

export function Hero({ title, description, buttons = [], align = "left", padding = "96px", image }: Props) {
  return <Section className={`puck-hero puck-hero-${align}`}>
    <div className="puck-hero-content" style={{ paddingTop: padding, paddingBottom: padding }}>
      <div className="puck-hero-copy"><h1>{title}</h1><div className="puck-hero-description" dangerouslySetInnerHTML={{ __html: description || "" }} /><div className="puck-hero-actions">{buttons.map((button: any, index: number) => <Button key={index} {...button} />)}</div></div>
      {image?.url && align !== "center" ? <div className="puck-hero-image" style={{ backgroundImage: `url(${image.url})` }} /> : null}
    </div>
  </Section>;
}

export function Card({ title, description, icon, mode = "flat" }: Props) {
  return <article className={`puck-card puck-card-${mode}`}><div className="puck-card-icon">{icon || "✦"}</div><h3>{title}</h3><p>{description}</p></article>;
}

export function Grid({ numColumns = 3, gap = 24, children }: Props) {
  return <Section><div className="puck-grid" style={{ gridTemplateColumns: `repeat(${numColumns}, minmax(0, 1fr))`, gap }}>{children}</div></Section>;
}

export function Flex({ direction = "row", justifyContent = "start", gap = 24, wrap = "wrap", children }: Props) {
  return <Section><div className="puck-flex" style={{ flexDirection: direction, justifyContent, gap, flexWrap: wrap }}>{children}</div></Section>;
}

export function Space({ size = "24px", directions = ["vertical", "horizontal"] }: Props) {
  return <div className={`puck-space ${directions?.length === 1 ? `puck-space-${directions[0]}` : ""}`} style={{ [directions?.length === 1 ? (directions[0] === "horizontal" ? "width" : "height") : "height"]: size } as any} />;
}

export function Stats({ items = [] }: Props) {
  return <Section maxWidth="916px"><div className="puck-stats">{items.map((item: any, index: number) => <div className="puck-stat" key={index}><span>{item.title}</span><strong>{item.description}</strong></div>)}</div></Section>;
}

export function Logos({ logos = [] }: Props) {
  return <Section><div className="puck-logos">{logos.map((logo: any, index: number) => <div className="puck-logo" key={index}>{logo.imageUrl ? <img src={logo.imageUrl} alt={logo.alt} /> : logo.alt}</div>)}</div></Section>;
}

export function Template({ children }: Props) {
  return <div className="puck-template">{children}</div>;
}

const handAuthoredPuckComponents = { Page, Heading, Text, RichText, Button, Hero, Card, Grid, Flex, Space, Stats, Logos, Template };

/** The page shell is compiler-generated; feature-rich Puck blocks remain app-owned React code. */
export const puckComponents = { ...handAuthoredPuckComponents, ...generatedComponents };
