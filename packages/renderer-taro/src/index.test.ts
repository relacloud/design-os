import { describe, expect, it } from "vitest";
import { isValidElement } from "react";
import type { ReactElement } from "react";
import type { PageDocument, PageNode } from "@designos/core";
import { renderTaroPage, rendererTarget } from "./index";

const node = (id: string, type: string, props: Record<string, unknown> = {}): PageNode => ({ id, type, props, children: [] });
const page: PageDocument = {
  version: "1.1.0", meta: {},
  root: { ...node("root", "Page"), children: [node("view", "View", { className: "panel" })] },
};
const Page = () => null;
const View = () => null;

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-taro", () => {
  it("declares the Taro runtime target", () => {
    expect(rendererTarget).toEqual({ id: "taro", kind: "runtime" });
  });
  it("maps page nodes to Taro host components using React elements", () => {
    const output = renderTaroPage(page, design, { Page, View });
    expect(isValidElement(output)).toBe(true);
    if (!isValidElement(output)) return;
    const element = output as ReactElement<{ children: ReactElement }>;
    expect(element.type).toBe(Page);
    expect(element.props.children.type).toBe(View);
    expect((element.props.children as ReactElement<{ className: string }>).props.className).toBe("panel");
  });
});
