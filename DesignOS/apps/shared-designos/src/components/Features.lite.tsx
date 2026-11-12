interface Feature { icon: string; title: string; description: string; }
interface FeaturesProps { label?: string; title?: string; subtitle?: string; items?: Feature[]; }
export default function Features({ label = "Features", title = "Everything you need", subtitle = "Powerful building blocks for your next website", items = [] }: FeaturesProps) {
  return <section className="features wrap" id="features"><div className="section-heading"><p className="eyebrow">{label}</p><h2>{title}</h2><p>{subtitle}</p></div><div className="feature-grid">{items.map((item, index) => <article className="feature-card" key={item.title}><div className="feature-top"><span className="feature-index">{"0" + (index + 1)}</span><span className="feature-icon">{item.icon}</span></div><h3>{item.title}</h3><p>{item.description}</p></article>)}</div></section>;
}
