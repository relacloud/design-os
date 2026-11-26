import { describe, expect, it } from "vitest";
import { isValidElement } from "react";
import type { ReactElement } from "react";
import type { PageDocument, PageNode } from "@designos/core";
import { renderReactNativePage, rendererTarget } from "./index";

const node = (id: string, type: string, props: Record<string, unknown> = {}): PageNode => ({ id, type, props, children: [] });
const page: PageDocument = {
  version: "1.1.0", meta: {},
  root: { ...node("root", "Screen", { accessibilityLabel: "Home" }), children: [node("text", "Text", { children: "Hello" })] },
};
const Screen = () => null;
const Text = () => null;

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-react-native", () => {
  it("declares the React Native target", () => {
    expect(rendererTarget).toEqual({ id: "reactNative", kind: "runtime" });
  });
  it("maps page nodes to host-supplied React Native components", () => {
    const output = renderReactNativePage(page, design, { Screen, Text });
    expect(isValidElement(output)).toBe(true);
    if (!isValidElement(output)) return;
    const element = output as ReactElement<{ accessibilityLabel: string; children: ReactElement }>;
    expect(element.type).toBe(Screen);
    expect(element.props.accessibilityLabel).toBe("Home");
    expect(element.props.children.type).toBe(Text);
  });
});
