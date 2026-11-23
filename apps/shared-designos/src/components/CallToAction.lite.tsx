interface CallToActionProps { variant?: string; headline?: string; subheadline?: string; buttonText?: string; }
export default function CallToAction(props: CallToActionProps) {
  return <section className={`cta wrap cta-${props.variant || "simple"}`} id="cta"><div><p className="eyebrow">Your next page starts here</p><h2>{props.headline || "Ready to get started?"}</h2><p>{props.subheadline || "Create your first site in minutes."}</p></div><a className="button button-primary" href="#top">{props.buttonText || "Start Free"}<span aria-hidden="true">→</span></a></section>;
}
