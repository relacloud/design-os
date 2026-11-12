interface CallToActionProps { headline?: string; subheadline?: string; buttonText?: string; }
export default function CallToAction({ headline = "Ready to get started?", subheadline = "Create your first site in minutes.", buttonText = "Start Free" }: CallToActionProps) {
  return <section className="cta wrap" id="cta"><div><p className="eyebrow">Your next page starts here</p><h2>{headline}</h2><p>{subheadline}</p></div><a className="button button-primary" href="#top">{buttonText}<span aria-hidden="true">→</span></a></section>;
}
