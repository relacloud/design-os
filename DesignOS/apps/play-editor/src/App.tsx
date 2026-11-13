import { Editor } from "@designos/editor";
import { createLocalDemoPublisher, readLocalDemoRevision } from "../../shared-designos/local-demo-publisher";
import { createMemoryPageHistory } from "../../shared-designos/local-demo-history";
import registry from "./registry";
import { components } from "./components";

const pageId = "play-editor-draft";
const publisherNamespace = "play-editor";
const publisher = createLocalDemoPublisher(publisherNamespace);
const expectedRevision = readLocalDemoRevision(publisherNamespace, pageId);
const history = createMemoryPageHistory(publisherNamespace);

export default function App() {
  return (
    <Editor
      registry={registry}
      components={components}
      publisher={publisher}
      pageId={pageId}
      expectedRevision={expectedRevision}
      history={history}
    />
  );
}
