import { Editor } from "@designos/editor";
import { createLocalDemoPublisher, readLocalDemoRevision } from "../../shared-designos/local-demo-publisher";
import registry from "./registry";
import { components } from "./components";

const pageId = "play-editor-draft";
const publisherNamespace = "play-editor";
const publisher = createLocalDemoPublisher(publisherNamespace);
const expectedRevision = readLocalDemoRevision(publisherNamespace, pageId);

export default function App() {
  return (
    <Editor
      registry={registry}
      components={components}
      publisher={publisher}
      pageId={pageId}
      expectedRevision={expectedRevision}
    />
  );
}
