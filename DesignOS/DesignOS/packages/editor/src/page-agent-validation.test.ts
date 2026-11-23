import { afterEach, describe, expect, it } from "vitest";
import { ComponentRegistry, createPage, type PageDocument } from "@designos/core";
import { validatePageAgentState } from "./page-agent-validation";
import { useEditorStore } from "./store/editor-store";

function registry() {
  const value = new ComponentRegistry();
  value.register({ type: "Text", displayName: "Text", fields: [{ name: "value", label: "Value", type: "text" }] });
  return value;
}

function pageWithText(text: string): PageDocument {
  const page = createPage("Agent test");
  page.root.children = [{ id: "text-1", type: "Text", props: { value: text }, children: [] }];
  return page;
}

afterEach(() => useEditorStore.getState().reset());

describe("page agent state", () => {
  it("accepts a valid candidate and summarizes changed props", () => {
    const current = pageWithText("Before");
    const next = pageWithText("After");
    const result = validatePageAgentState(current, next, registry(), { canEditContent: true });
    expect(result.valid).toBe(true);
    expect(result.changes).toEqual([expect.objectContaining({ path: "root.children[0].props.value", before: "Before", after: "After" })]);
  });

  it("rejects unknown components without mutating the editor", () => {
    const current = pageWithText("Before");
    const next = pageWithText("After");
    next.root.children[0].type = "Unknown";
    const result = validatePageAgentState(current, next, registry());
    expect(result.valid).toBe(false);
    expect(result.diagnostics.some((item) => item.message.includes("not registered"))).toBe(true);
  });

  it("applies one agent call as one undoable history entry", () => {
    const current = pageWithText("Before");
    const next = pageWithText("After");
    useEditorStore.getState().setPage(current, { recordHistory: false });
    const result = useEditorStore.getState().applyPageState(next, { label: "Agent: Updated text", source: "agent" });
    expect(result.status).toBe("applied");
    expect(useEditorStore.getState().past).toHaveLength(1);
    expect(useEditorStore.getState().past[0].source).toBe("agent");
    useEditorStore.getState().undo();
    expect(useEditorStore.getState().page.root.children[0].props.value).toBe("Before");
    useEditorStore.getState().redo();
    expect(useEditorStore.getState().page.root.children[0].props.value).toBe("After");
  });
});
