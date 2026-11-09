import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import { ComponentRegistry, createPage } from "@designos/core";
import type { PageNode } from "@designos/core";
import { Editor, useEditorStore } from "@designos/editor";

const registry = new ComponentRegistry();
registry.register({ type: "Page", displayName: "Page", fields: [], capabilities: { canHaveChildren: true } });
registry.register({
  type: "Host", displayName: "Host", fields: [],
  slots: [
    { name: "header", label: "Header" },
    { name: "body", label: "Body", allowedComponents: ["Text"], maxChildren: 1 },
    { name: "footer", label: "Footer" },
  ],
});
registry.register({ type: "Text", displayName: "Text", fields: [{ name: "text", label: "Text", type: "text", defaultValue: "New text" }] });

function Host({ slots }: { slots?: Record<string, React.ReactNode> }) {
  return <section data-testid="host"><h2>Fixture host</h2>{slots?.header}{slots?.body}{slots?.footer}<div data-testid="scroll-spacer" style={{ height: 1800 }} /></section>;
}
function Text({ text }: { text?: string }) {
  return <p data-testid="slot-text">{text ?? "New text"}</p>;
}
const components = { Host, Text };
const page = createPage("Slot drag test");
const host: PageNode = { id: "fixture-host", type: "Host", props: {}, children: [], slots: { header: [], body: [], footer: [] } };
page.root.children = [host];

function Fixture() {
  const setPage = useEditorStore((state) => state.setPage);
  useEffect(() => { setPage(page); }, [setPage]);
  return <Editor registry={registry} components={components} preview={{ stylesheets: ["/preview-global.css"] }} />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(<Fixture />);
