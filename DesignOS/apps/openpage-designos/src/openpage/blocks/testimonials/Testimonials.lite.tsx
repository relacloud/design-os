import { useStore } from "@builder.io/mitosis";

type Testimonial = {
  id?: string;
  key?: string;
  name?: string;
  role?: string;
  quote?: string;
  rating?: number;
  avatar?: string;
};

type Props = {
  title?: string;
  subtitle?: string;
  items?: Testimonial[];
  variant?: "cards" | "carousel" | "spotlight" | string;
};

export default function Testimonials(props: Props) {
  const state = useStore({
    activeIndex: 0,
    previous() {
      const length = (props.items || []).length;
      this.activeIndex = length === 0 ? 0 : (this.activeIndex - 1 + length) % length;
    },
    next() {
      const length = (props.items || []).length;
      this.activeIndex = length === 0 ? 0 : (this.activeIndex + 1) % length;
    },
    select(index: number) {
      this.activeIndex = index;
    },
  });

  return (
    <div className="scroll-revealed" data-openpage-block-wrapper="true" style={{ display: "contents" }}>
      <Show when={props.variant === "carousel"} else={<Show when={props.variant === "spotlight"} else={<section className="px-6 @md:px-10 py-16 @md:py-20">
        <div className="reveal-fade-up reveal-d1 text-center mb-10">
          <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">{props.title || "What people say"}</h2>
          {props.subtitle ? <p className="text-text-2 text-sm max-w-lg mx-auto">{props.subtitle}</p> : null}
        </div>
        <div className="grid grid-cols-1 @2xl:grid-cols-3 gap-4">
          <For each={props.items}>{(item: Testimonial, index: number) => (
            <article key={item.id || item.key || item.name || item.quote || `testimonial-${index}`} className="bg-bg-2 border border-border-default rounded-xl p-5">
              <p className="text-[13px] text-text-1 leading-relaxed mb-4 italic">&quot;{item.quote || ""}&quot;</p>
              <span aria-label={`${item.rating || 0} out of 5 stars`}>{item.rating || 0}/5</span>
              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border-subtle">
                {item.avatar ? <img src={item.avatar} alt={item.name || "Customer"} className="w-9 h-9 rounded-full object-cover" /> : <div className="w-9 h-9 rounded-full bg-bg-4 flex items-center justify-center text-[11px] font-semibold"><span aria-hidden="true">{(item.name || "Customer").charAt(0)}</span></div>}
                <div><div className="text-[12.5px] font-semibold">{item.name || "Customer"}</div><div className="text-[11px] text-text-3">{item.role || ""}</div></div>
              </div>
            </article>
          )}</For>
        </div>
      </section>}>
        <section className="px-6 @md:px-10 py-16 @md:py-24">
          <Show when={(props.items || []).length > 0}>
            <div className="max-w-2xl mx-auto text-center">
              <p className="text-xl @md:text-2xl text-text-0 leading-relaxed mb-8 italic">&quot;{props.items?.[0]?.quote || ""}&quot;</p>
              <span aria-label={`${props.items?.[0]?.rating || 0} out of 5 stars`}>{props.items?.[0]?.rating || 0}/5</span>
              <div className="flex items-center justify-center gap-3 mt-6">
                <div className="w-12 h-12 rounded-full bg-bg-4 flex items-center justify-center text-sm font-semibold"><span aria-hidden="true">{(props.items?.[0]?.name || "Customer").charAt(0)}</span></div>
                <div className="text-left"><div className="text-sm font-semibold">{props.items?.[0]?.name || "Customer"}</div><div className="text-[12px] text-text-3">{props.items?.[0]?.role || ""}</div></div>
              </div>
            </div>
          </Show>
        </section>
      </Show>}>
        <section className="px-6 @md:px-10 py-16 @md:py-20">
          <div className="reveal-fade-up reveal-d1 text-center mb-10">
            <h2 className="text-2xl @md:text-3xl font-bold tracking-tight mb-2">{props.title || "What people say"}</h2>
            {props.subtitle ? <p className="text-text-2 text-sm max-w-lg mx-auto">{props.subtitle}</p> : null}
          </div>
          <Show when={(props.items || []).length > 0}>
            <div className="max-w-2xl mx-auto text-center">
              <p className="text-lg text-text-0 leading-relaxed mb-4 italic">&quot;{props.items?.[state.activeIndex]?.quote || ""}&quot;</p>
              <span aria-label={`${props.items?.[state.activeIndex]?.rating || 0} out of 5 stars`}>{props.items?.[state.activeIndex]?.rating || 0}/5</span>
              <p className="text-sm font-semibold mt-4">{props.items?.[state.activeIndex]?.name || "Customer"}</p>
              <p className="text-[11px] text-text-3">{props.items?.[state.activeIndex]?.role || ""}</p>
              <div className="flex items-center justify-center gap-4 mt-6">
                <button type="button" aria-label="Previous testimonial" onClick={() => state.previous()}>Previous</button>
                <For each={props.items}>{(item: Testimonial, index: number) => <button key={item.id || item.key || item.name || item.quote || `testimonial-control-${index}`} type="button" aria-label={`Show testimonial ${index + 1}`} onClick={() => state.select(index)}>{index === state.activeIndex ? "●" : "○"}</button>}</For>
                <button type="button" aria-label="Next testimonial" onClick={() => state.next()}>Next</button>
              </div>
            </div>
          </Show>
        </section>
      </Show>
    </div>
  );
}
