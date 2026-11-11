import { useEffect } from "react";
import type { PageDocument } from "@designos/core";
import { Editor, useEditorStore } from "@designos/editor";
import { createLocalDemoPublisher, readLocalDemoRevision } from "../../shared-designos/local-demo-publisher";
import sharedOpenPage from "../../shared-designos/openpage-page.json";
import registry from "./registry";
import { openPageComponents } from "./openpage/components";

const openPageStarter = sharedOpenPage as PageDocument;
const pageId = "openpage-starter";
const publisherNamespace = "openpage-designos";
const publisher = createLocalDemoPublisher(publisherNamespace);
const expectedRevision = readLocalDemoRevision(publisherNamespace, pageId);

export default function App() {
  const setPage = useEditorStore((state) => state.setPage);

  useEffect(() => {
    setPage(openPageStarter);
  }, [setPage]);

  return (
    <Editor
      registry={registry}
      components={openPageComponents}
      publisher={publisher}
      pageId={pageId}
      expectedRevision={expectedRevision}
    />
  );
}
