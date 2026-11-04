import { useEffect } from "react";
import { Editor } from "@designos/editor";
import { useEditorStore } from "@designos/editor";
import registry from "./registry";
import { openPageComponents } from "./openpage/components";
import { openPageStarter } from "./page";

export default function App() {
  const setPage = useEditorStore((state) => state.setPage);

  useEffect(() => {
    setPage(openPageStarter);
  }, [setPage]);

  return <Editor registry={registry} components={openPageComponents} />;
}
