import { useStore } from "@builder.io/mitosis";

type FaqItem = {
  id?: string;
  key?: string;
  question?: string;
  answer?: string;
};

type Props = {
  title?: string;
  subtitle?: string;
  items?: FaqItem[];
  variant?: string;
};

export default function Faq(props: Props) {
  const state = useStore({
    openIndex: 0,
    toggle(index: number) {
      this.openIndex = this.openIndex === index ? -1 : index;
    },
  });

  return (
    <div className="scroll-revealed" data-openpage-block-wrapper="true" style={{ display: "contents" }}>
      <section className="px-6 @md:px-10 py-16 @md:py-20">
        <div className="reveal-fade-up reveal-d1 text-center mb-10">
          <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">{props.title || "Frequently Asked Questions"}</h2>
          {props.subtitle ? <p className="text-text-2 text-sm max-w-lg mx-auto">{props.subtitle}</p> : null}
        </div>
        <div className="max-w-2xl mx-auto">
          <For each={props.items}>{(item: FaqItem, index: number) => (
            <div key={item.id || item.key || item.question || `faq-${index}`} className="border-b border-border-subtle">
              <button
                type="button"
                aria-expanded={state.openIndex === index}
                className="w-full flex items-center justify-between py-4 text-left"
                onClick={() => state.toggle(index)}
              >
                <span className="text-[13.5px] font-medium">{item.question || "Question"}</span>
                <span aria-hidden="true" className="text-text-3">{state.openIndex === index ? "−" : "+"}</span>
              </button>
              <Show when={state.openIndex === index}>
                <div className="pb-4">
                  <p className="text-[12.5px] text-text-2 leading-relaxed">{item.answer || ""}</p>
                </div>
              </Show>
            </div>
          )}</For>
        </div>
      </section>
    </div>
  );
}
