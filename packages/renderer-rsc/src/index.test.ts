import { describe, expect, it } from "vitest";
import { isValidElement } from "react";
import type { ReactElement } from "react";
import type { PageDocument, PageNode } from "@designos/core";
import { renderRscPage, rendererTarget } from "./index";

const node = (id: string, type: string, props: Record<string, unknown> = {}): PageNode => ({ id, type, props, children: [] });
const page: PageDocument = {
  version: "1.1.0", meta: {},
  root: { ...node("root", "Shell", { title: "RSC" }), children: [node("child", "Label", { text: "Body" })], slots: { header: [node("header", "Label", { text: "Top" })] } },
};
const Shell = () => null;
const Label = () => null;

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-rsc", () => {
  it("declares the server-rendered React target", () => {
    expect(rendererTarget).toEqual({ id: "rsc", kind: "runtime" });
  });
  it("builds server-compatible React elements with child and named-slot projections", () => {
    const output = renderRscPage(page, design, { Shell, Label });
    expect(isValidElement(output)).toBe(true);
    if (!isValidElement(output)) return;
    const element = output as ReactElement<{ title: string; children: ReactElement; slots: Record<string, ReactElement[]> }>;
    expect(element.type).toBe(Shell);
    expect(element.props.title).toBe("RSC");
    expect(element.props.children.type).toBe(Label);
    expect(element.props.slots.header[0].type).toBe(Label);
  });
});
