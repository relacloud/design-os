import { describe, expect, it } from "vitest";
import { compileComponent } from "@designos/compiler-core";
import { bladeTarget, createBladeCompiler, generateBladeMitosis } from "./index";
import type { ComponentIR } from "@designos/compiler-core";

const hero: ComponentIR = {
  version: "0.1",
  name: "Hero",
  imports: [],
  props: [{ name: "title" }],
  state: [],
  root: {
    kind: "element",
    tag: "section",
    attributes: [{ name: "data-title", binding: { kind: "expression", code: "props.title" } }],
    children: [
      { kind: "element", tag: "h1", children: [{ kind: "expression", binding: { kind: "expression", code: "props.title" } }] },
      { kind: "slot", name: "default" },
    ],
  },
};

describe("Blade compiler target", () => {
  it("generates Blade templates from neutral IR", async () => {
    const result = await compileComponent(hero, createBladeCompiler(), { target: "blade" });
    expect(result.files[0]?.contents).toContain("<section data-title=\"{{ ($props['title'] ?? null) }}\">");
    expect(result.files[0]?.contents).toContain("{{ ($props['title'] ?? null) }}");
    expect(result.files[0]?.contents).toContain("$slots['default']");
    expect(result.diagnostics.filter((item) => item.severity === "error")).toHaveLength(0);
  });

  it("warns when client state is not representable in Blade", async () => {
    const result = await compileComponent({ ...hero, state: [{ name: "open", initialValue: "false" }] }, createBladeCompiler(), { target: "blade" });
    expect(result.diagnostics.map((item) => item.code)).toContain("BLADE_STATE_UNSUPPORTED");
  });

  it("exposes a target definition for project compilation", () => {
    expect(bladeTarget.name).toBe("blade");
    expect(bladeTarget.generateProjectRegistry?.([{ type: "Hero", modulePath: "components/Hero.blade.php" }]).contents).toContain("designos::components/Hero");
  });

  it("renders scoped loops and template literals as valid Blade PHP", () => {
    const result = generateBladeMitosis({
      name: "Links",
      children: [{
        name: "ul",
        children: [{
          name: "For",
          bindings: { each: { code: "props.links" } },
          scope: { forName: "link", indexName: "index" },
          children: [{
            name: "a",
            bindings: {
              key: { code: "`${link}-${index}`" },
              href: { code: "link === 'Home' ? '/' : `/${link.toLowerCase()}`" },
              _text: { code: "link" },
            },
          }],
        }],
      }],
    } as any);
    const output = result.files[0]?.contents ?? "";
    expect(output).toContain("@foreach (($props['links'] ?? null) as $index => $link)");
    expect(output).toContain("$link === 'Home'");
    expect(output).not.toContain("as $link, $index");
    expect(output).not.toContain("`${");
  });

  it("renders optional indexed properties and array length as PHP", () => {
    const result = generateBladeMitosis({
      name: "Testimonials",
      children: [{
        name: "Show",
        bindings: { when: { code: "(props.items || []).length > 0" } },
        children: [{
          name: "p",
          bindings: { _text: { code: "props.items?.[state.activeIndex]?.quote || ''" } },
        }],
      }],
    } as any);
    const output = result.files[0]?.contents ?? "";
    expect(output).toContain("count((($props['items'] ?? null) ?? [])) > 0");
    expect(output).toContain("(($props['items'] ?? null)[($state['activeIndex'] ?? null)]['quote'] ?? null)");
    expect(output).not.toContain("?.");
  });
});
