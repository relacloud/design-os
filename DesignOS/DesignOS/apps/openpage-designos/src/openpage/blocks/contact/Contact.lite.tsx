import { useStore } from "@builder.io/mitosis";

type Props = {
  title?: string;
  subtitle?: string;
  variant?: string;
};

export default function Contact(props: Props) {
  const state = useStore({
    submitted: false,
    submit() {
      this.submitted = true;
    },
  });

  return (
    <div className="scroll-revealed" data-openpage-block-wrapper="true" style={{ display: "contents" }}>
      <section className="px-6 @md:px-10 py-16 @md:py-20">
        <div className="max-w-lg mx-auto">
          <div className="reveal-fade-up reveal-d1 text-center mb-8">
            <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">{props.title || "Get in Touch"}</h2>
            {props.subtitle ? <p className="text-text-2 text-sm">{props.subtitle}</p> : null}
          </div>
          <form
            className="reveal-fade-up reveal-d2 space-y-4"
            onSubmit={(event) => { event.preventDefault(); state.submit(); }}
          >
            <div className="grid grid-cols-1 @sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-[11.5px] text-text-2 mb-1.5 font-medium">Name</span>
                <input type="text" required placeholder="Your name" className="w-full px-3 py-2.5 rounded-lg border border-border-default bg-bg-2 text-text-0" />
              </label>
              <label className="block">
                <span className="block text-[11.5px] text-text-2 mb-1.5 font-medium">Email</span>
                <input type="email" required placeholder="you@example.com" className="w-full px-3 py-2.5 rounded-lg border border-border-default bg-bg-2 text-text-0" />
              </label>
            </div>
            <label className="block">
              <span className="block text-[11.5px] text-text-2 mb-1.5 font-medium">Message</span>
              <textarea required rows={4} placeholder="How can we help?" className="w-full px-3 py-2.5 rounded-lg border border-border-default bg-bg-2 text-text-0" />
            </label>
            <button type="submit" className="w-full py-3 rounded-lg bg-green text-black text-sm font-semibold">Send Message</button>
            {state.submitted ? <p role="status" aria-live="polite" className="text-sm text-green">Message sent! We'll be in touch soon.</p> : null}
          </form>
        </div>
      </section>
    </div>
  );
}
