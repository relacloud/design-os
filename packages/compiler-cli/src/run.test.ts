import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { runCli } from "./run";

const temporaryRoots: string[] = [];

async function createProjectRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "designos-compiler-cli-"));
  temporaryRoots.push(root);
  await mkdir(join(root, "src/assets"), { recursive: true });
  await writeFile(join(root, "src/assets/hero-glow.png"), Buffer.from([0, 1, 2, 255]));
  await writeFile(join(root, "designos.project.json"), JSON.stringify({
    schemaVersion: "1",
    components: [
      {
        manifest: { type: "hero", displayName: "Hero", fields: [] },
        implementation: {
          kind: "ir",
          component: {
            version: "0.1",
            name: "Hero",
            imports: [],
            props: [],
            state: [],
            root: { kind: "element", tag: "section", children: [{ kind: "text", value: "Generated" }] },
          },
        },
        outputDirectory: "src/components",
        assets: [{ source: "src/assets/hero-glow.png" }],
      },
    ],
  }));
  return root;
}

afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

describe("DesignOS compiler CLI", () => {
  it("writes generated React modules, a components registry, and declared assets under dist", async () => {
    const root = await createProjectRoot();
    const messages: string[] = [];
    const errors: string[] = [];
    const exitCode = await runCli(["compile", "--target", "react"], {
      log: (message) => messages.push(message),
      error: (message) => errors.push(message),
    }, root);

    expect(exitCode).toBe(0);
    expect(errors).toEqual([]);
    expect(messages.join("\n")).toContain("MITOSIS_TARGET_SEMANTICS_UNVERIFIED");
    const generatedHero = await readFile(join(root, "dist/designos/react/src/components/Hero.tsx"), "utf8");
    expect(generatedHero).toContain("// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.");
    expect(generatedHero).toContain("export default");
    expect(await readFile(join(root, "dist/designos/react/components.ts"), "utf8")).toContain('"hero": DesignOSComponent0');
    const manifests = JSON.parse(await readFile(join(root, "dist/designos/react/manifests.json"), "utf8")) as Record<string, unknown>;
    expect(manifests.hero).toEqual({ type: "hero", displayName: "Hero", fields: [] });
    expect(await readFile(join(root, "dist/designos/react/src/assets/hero-glow.png"))).toEqual(Buffer.from([0, 1, 2, 255]));
  });

  it("parses a version-2 DesignOS TSX project through Mitosis and preserves authored React behavior", async () => {
    const root = await createProjectRoot();
    await mkdir(join(root, "src/components"), { recursive: true });
    await writeFile(join(root, "src/components/Counter.lite.tsx"), `
import { useStore, onMount } from "@builder.io/mitosis";
import "./Counter.css";
interface CounterProps { label: string }
export default function Counter(props: CounterProps) {
  const state = useStore({ value: 0, increment() { this.value++; } });
  onMount(() => { console.log("mounted"); });
  return <button onClick={() => state.increment()}>{props.label}: {state.value}</button>;
}
`);
    await writeFile(join(root, "src/components/Counter.designos.json"), JSON.stringify({
      type: "counter",
      displayName: "Counter",
      fields: [{ name: "label", label: "Label", type: "text", required: true }],
    }));
    await writeFile(join(root, "src/components/Counter.css"), ".counter { color: rebeccapurple; }\n");
    await writeFile(join(root, "designos.project.json"), JSON.stringify({
      schemaVersion: "2",
      components: [{
        source: "src/components/Counter.lite.tsx",
        manifest: "src/components/Counter.designos.json",
        styles: [{ source: "src/components/Counter.css" }],
      }],
    }));

    const messages: string[] = [];
    const errors: string[] = [];
    const exitCode = await runCli(["compile", "--target", "react"], {
      log: (message) => messages.push(message),
      error: (message) => errors.push(message),
    }, root);

    expect(exitCode).toBe(0);
    expect(errors).toEqual([]);
    const component = await readFile(join(root, "dist/designos/react/src/components/Counter.tsx"), "utf8");
    expect(component).toContain("useState");
    expect(component).toContain("useEffect");
    expect(component).toContain("onClick");
    expect(component).toContain("props.label");
    expect(component).toContain('import "./Counter.css";');
    expect(await readFile(join(root, "dist/designos/react/src/components/Counter.css"), "utf8"))
      .toContain("rebeccapurple");
    expect(await readFile(join(root, "dist/designos/react/components.ts"), "utf8"))
      .toContain('"counter": DesignOSComponent0');
    const manifests = JSON.parse(await readFile(join(root, "dist/designos/react/manifests.json"), "utf8")) as Record<string, any>;
    expect(manifests.counter).toMatchObject({
      type: "counter",
      displayName: "Counter",
      fields: [{ name: "label", type: "text" }],
    });
    expect(messages.join("\n")).toContain("MITOSIS_TARGET_SEMANTICS_UNVERIFIED");
  });

  it("prints help without requiring a project config", async () => {
    const messages: string[] = [];
    const exitCode = await runCli(["--help"], { log: (message) => messages.push(message), error: () => undefined });
    expect(exitCode).toBe(0);
    expect(messages.join("\n")).toContain("designos compile --target <target>");
  });

  it("surfaces known event-loss diagnostics when compiling source for Liquid", async () => {
    const root = await createProjectRoot();
    await mkdir(join(root, "src/components"), { recursive: true });
    await writeFile(join(root, "src/components/Action.lite.tsx"), `
import { useStore } from "@builder.io/mitosis";
export default function Action() {
  const state = useStore({ clicked: false, click() { this.clicked = true; } });
  return <button onClick={() => state.click()}>{state.clicked ? "Clicked" : "Click"}</button>;
}
`);
    await writeFile(join(root, "src/components/Action.designos.json"), JSON.stringify({
      type: "action",
      displayName: "Action",
      fields: [],
    }));
    await writeFile(join(root, "designos.project.json"), JSON.stringify({
      schemaVersion: "2",
      components: [{
        source: "src/components/Action.lite.tsx",
        manifest: "src/components/Action.designos.json",
      }],
    }));

    const messages: string[] = [];
    const errors: string[] = [];
    const exitCode = await runCli(["compile", "--target", "liquid"], {
      log: (message) => messages.push(message),
      error: (message) => errors.push(message),
    }, root);

    expect(exitCode).toBe(0);
    expect(errors).toEqual([]);
    expect(messages.join("\n")).toContain("MITOSIS_EVENT_HANDLER_NOT_PRESERVED");
    const output = await readFile(join(root, "dist/designos/liquid/src/components/Action.liquid"), "utf8");
    expect(output).not.toContain("onClick");
    expect(output).toContain("Click");
  });
});
