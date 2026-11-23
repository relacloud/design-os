import { describe, expect, it } from "vitest";
import { generateMitosisSourceComponent, parseMitosisSource } from "./index";

const authoredSource = `
import { useStore, useRef, onMount, useContext, useTarget } from "@builder.io/mitosis";
import { ThemeContext } from "./theme";

interface CounterProps {
  title: string;
  visible?: boolean;
  items: Array<{ id: string; label: string }>;
}

export default function Counter(props: CounterProps) {
  const state = useStore({
    count: 0,
    increment() { this.count++; },
  });
  const buttonRef = useRef(null);
  const theme = useContext(ThemeContext);
  onMount(() => { console.log("mounted"); });

  return (
    <section class={theme.className}>
      <button ref={buttonRef} onClick={() => state.increment()}>{props.title}: {state.count}</button>
      <Show when={props.visible} else={<span>Hidden</span>}>
        <Slot name="details">Fallback</Slot>
      </Show>
      <For each={props.items}>{(item, index) => <p key={item.id}>{index}: {item.label}</p>}</For>
      {useTarget({ react: <strong>React</strong>, default: <em>Other target</em> })}
    </section>
  );
}
`;

function flattenNodes(nodes: any[]): any[] {
  return nodes.flatMap((node) => [
    node,
    ...flattenNodes(node.children ?? []),
    ...Object.values(node.slots ?? {}).flatMap((slotNodes: any) => flattenNodes(slotNodes)),
  ]);
}

describe("Mitosis TSX source bridge", () => {
  it("preserves Mitosis-authored state, lifecycle, context, refs, slots, subcomponent control nodes and target blocks", () => {
    const component = parseMitosisSource(authoredSource, { filePath: "src/components/Counter.lite.tsx" });

    expect(component["@type"]).toBe("@builder.io/mitosis/component");
    expect(component.name).toBe("Counter");
    expect(component.state.count).toMatchObject({ code: "0", type: "property" });
    expect(component.state.increment?.type).toBe("method");
    expect(component.hooks.onMount).toHaveLength(1);
    expect(Object.keys(component.refs)).toEqual(["buttonRef"]);
    expect(component.context.get.theme).toMatchObject({ name: "ThemeContext", path: "./theme:ThemeContext" });
    const nodes = flattenNodes(component.children);
    expect(nodes.some((node) => node.name === "Show" && Boolean(node.meta.else))).toBe(true);
    expect(nodes.some((node) => node.name === "For")).toBe(true);
    expect(component.targetBlocks).toBeDefined();
  });

  it("generates React from the native Mitosis component and retains interactive behavior", () => {
    const component = parseMitosisSource(authoredSource);
    const result = generateMitosisSourceComponent(component, "react", { prettier: false });

    expect(result.files).toHaveLength(1);
    const output = result.files[0].contents;
    expect(output).toContain("useState");
    expect(output).toContain("useEffect");
    expect(output).toContain("onClick");
    expect(output).toContain("ThemeContext");
    expect(output).toContain("Fallback");
    expect(result.diagnostics.some((diagnostic) => diagnostic.code === "MITOSIS_TARGET_SEMANTICS_UNVERIFIED")).toBe(true);
    expect(result.diagnostics.some((diagnostic) => diagnostic.severity === "error")).toBe(false);
  });

  it("reports source event handlers omitted by Liquid and Template without warning on targets that retain them", () => {
    const component = parseMitosisSource(`
      export default function Interactive(props) {
        return <button onClick={() => props.activate()}>Activate</button>;
      }
    `);

    for (const target of ["liquid", "template"] as const) {
      const result = generateMitosisSourceComponent(component, target, { prettier: false });
      const output = result.files.map(({ contents }) => contents).join("\n");
      expect(output).not.toContain("onClick");
      expect(output).not.toContain("props.activate");
      expect(result.diagnostics).toContainEqual(expect.objectContaining({
        code: "MITOSIS_EVENT_HANDLER_NOT_PRESERVED",
        severity: "warning",
        path: "source.events",
      }));
    }

    for (const target of ["react", "html", "builder"] as const) {
      const result = generateMitosisSourceComponent(component, target, { prettier: false });
      expect(result.diagnostics.map(({ code }) => code)).not.toContain("MITOSIS_EVENT_HANDLER_NOT_PRESERVED");
      const output = result.files.map(({ contents }) => contents).join("\n");
      if (target === "react") expect(output).toContain("onClick");
      if (target === "html") expect(output).toContain("addEventListener('click'");
      if (target === "builder") expect(output).toContain('"click": "props.activate()"');
    }

    const callbackProp = parseMitosisSource(`
      export default function CallbackCard(props) {
        return <Widget renderItem={() => props.renderItem()} />;
      }
    `);
    for (const target of ["liquid", "template"] as const) {
      const result = generateMitosisSourceComponent(callbackProp, target, { prettier: false });
      expect(result.diagnostics.map(({ code }) => code)).not.toContain("MITOSIS_EVENT_HANDLER_NOT_PRESERVED");
    }
  });

  it("diagnoses Swift source slot composition and outlets that lose caller-provided content", () => {
    const namedProjection = parseMitosisSource(`
      export default function Parent() {
        return <Card><strong slot="header">NamedHeader</strong><span>Body</span></Card>;
      }
    `);
    const swiftProjection = generateMitosisSourceComponent(namedProjection, "swift", { prettier: false });
    const projectionOutput = swiftProjection.files.map((file) => file.contents).join("\n");
    expect(swiftProjection.diagnostics).toContainEqual(expect.objectContaining({
      code: "MITOSIS_NAMED_COMPONENT_SLOT_NOT_PRESERVED",
      severity: "warning",
      path: "source.children.slots",
    }));
    expect(projectionOutput).not.toContain("header");

    const outlet = parseMitosisSource(`
      export default function Card() {
        return <article><Slot name="header">OutletFallback</Slot></article>;
      }
    `);
    const swiftOutlet = generateMitosisSourceComponent(outlet, "swift", { prettier: false });
    const outletOutput = swiftOutlet.files.map((file) => file.contents).join("\n");
    expect(swiftOutlet.diagnostics).toContainEqual(expect.objectContaining({
      code: "MITOSIS_SLOT_OUTLET_NOT_PRESERVED",
      severity: "warning",
      path: "source.children.slot",
    }));
    expect(outletOutput).toContain("Slot");
    expect(outletOutput).toContain("OutletFallback");
    const reactOutlet = generateMitosisSourceComponent(outlet, "react", { prettier: false });
    expect(reactOutlet.diagnostics.map(({ code }) => code)).not.toContain("MITOSIS_SLOT_OUTLET_NOT_PRESERVED");
    expect(reactOutlet.files.map(({ contents }) => contents).join("\n")).toContain("props.header");
  });

  it("reports the source path when the upstream parser rejects malformed TSX", () => {
    expect(() => parseMitosisSource("export default function Broken( {", { filePath: "src/Broken.lite.tsx" }))
      .toThrow("src/Broken.lite.tsx");
  });
});
