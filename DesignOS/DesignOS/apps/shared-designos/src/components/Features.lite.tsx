interface Feature { icon: string; title: string; description: string; }
interface FeaturesProps { variant?: string; label?: string; title?: string; subtitle?: string; items?: Feature[]; }
export default function Features(props: FeaturesProps) {
  return <section className={`features wrap features-${props.variant || "grid"}`} id="features"><div className="section-heading"><p className="eyebrow">{props.label || "Features"}</p><h2>{props.title || "Everything you need"}</h2><p>{props.subtitle || "Powerful building blocks for your next website"}</p></div><div className="feature-grid">{props.items?.map((item, index) => <article className="feature-card" key={item.id || item.key || item.title || item.description || `feature-${index}`}><div className="feature-top"><span className="feature-index">{"0" + (index + 1)}</span><span className="feature-icon" aria-hidden="true">{item.icon}</span></div><h3>{item.title}</h3><p>{item.description}</p></article>)}</div></section>;
}
