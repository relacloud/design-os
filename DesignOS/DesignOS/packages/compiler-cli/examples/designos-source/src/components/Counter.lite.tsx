import { onMount, useStore } from "@builder.io/mitosis";
import "./Counter.css";

interface CounterProps {
  title: string;
  start?: number;
  items: Array<{ id: string; label: string }>;
  showItems?: boolean;
}

export default function Counter(props: CounterProps) {
  const state = useStore({
    value: props.start ?? 0,
    increment() {
      this.value++;
    },
  });

  onMount(() => {
    console.log("Counter mounted");
  });

  return (
    <section class="counter">
      <h2>{props.title}</h2>
      <button onClick={() => state.increment()}>{state.value}</button>
      <Show when={props.showItems} else={<p>No items</p>}>
        <For each={props.items}>{(item) => <p key={item.id}>{item.label}</p>}</For>
      </Show>
      <Slot name="footer">Default footer</Slot>
    </section>
  );
}
