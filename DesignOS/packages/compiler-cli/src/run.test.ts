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
    expect(await readFile(join(root, "dist/designos/react/src/assets/hero-glow.png"))).toEqual(Buffer.from([0, 1, 2, 255]));
  });

  it("prints help without requiring a project config", async () => {
    const messages: string[] = [];
    const exitCode = await runCli(["--help"], { log: (message) => messages.push(message), error: () => undefined });
    expect(exitCode).toBe(0);
    expect(messages.join("\n")).toContain("designos compile --target <target>");
  });
});
