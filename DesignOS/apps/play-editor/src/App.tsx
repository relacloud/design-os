import { Editor } from "@designos/editor";
import registry from "./registry";
import { components } from "./components";

export default function App() {
  return (
    <Editor
      registry={registry}
      components={components}
    />
  );
}