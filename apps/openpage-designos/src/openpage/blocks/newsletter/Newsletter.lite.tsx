import { useStore } from "@builder.io/mitosis";

type Props = {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  socialProof?: string;
  variant?: string;
};

export default function Newsletter(props: Props) {
  const state = useStore({
    subscribed: false,
    subscribe() {
      this.subscribed = true;
    },
  });

  return (
    <div className="scroll-revealed" data-openpage-block-wrapper="true" style={{ display: "contents" }}>
      <section className="px-6 @md:px-10 py-16 @md:py-20">
        <div className="max-w-lg mx-auto">
          <div className="reveal-fade-up reveal-d1 text-center mb-8">
            <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">{props.title || "Stay in the loop"}</h2>
            {props.subtitle ? <p className="text-text-2 text-sm max-w-lg mx-auto">{props.subtitle}</p> : null}
          </div>
          <form
            className="reveal-fade-up reveal-d2 flex gap-2 max-w-sm mx-auto"
            onSubmit={(event) => { event.preventDefault(); state.subscribe(); }}
          >
            <label className="sr-only" htmlFor="newsletter-email">Email address</label>
            <input id="newsletter-email" required type="email" placeholder="you@example.com" className="flex-1 px-4 py-2 rounded-lg border border-border-default bg-bg-2" />
            <button type="submit" className="px-5 py-2 rounded-lg bg-green text-black">{props.buttonText || "Subscribe"}</button>
          </form>
          {props.socialProof ? <p className="text-center text-xs text-text-3 mt-3">{props.socialProof}</p> : null}
          {state.subscribed ? <p role="status" aria-live="polite" className="text-center text-sm text-green mt-3">You're subscribed!</p> : null}
        </div>
      </section>
    </div>
  );
}
