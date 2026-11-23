import { useEffect } from "react";
import type { PageDocument } from "@designos/core";
import { Editor, useEditorStore } from "@designos/editor";
import { createLocalDemoPublisher, readLocalDemoRevision } from "../../shared-designos/local-demo-publisher";
import { createMemoryPageHistory } from "../../shared-designos/local-demo-history";
import puckStarterJson from "./page.json";
import registry from "./registry";
import { puckComponents } from "./puck/components";

const puckStarter = puckStarterJson as PageDocument;
const pageId = "puck-starter";
const publisherNamespace = "puck-designos";
const publisher = createLocalDemoPublisher(publisherNamespace);
const expectedRevision = readLocalDemoRevision(publisherNamespace, pageId);
const history = createMemoryPageHistory(publisherNamespace);

export default function App() {
  const setPage = useEditorStore((state) => state.setPage);

  useEffect(() => {
    setPage(puckStarter, { recordHistory: false });
  }, [setPage]);

  return (
    <Editor
      registry={registry}
      components={puckComponents}
      publisher={publisher}
      pageId={pageId}
      expectedRevision={expectedRevision}
      history={history}
    />
  );
}
