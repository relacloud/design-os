import { useEffect } from "react";
import { Editor, useEditorStore } from "@designos/editor";
import registry from "./registry";
import { puckComponents } from "./puck/components";
import { puckStarter } from "./page";

export default function App() {
  const setPage = useEditorStore((state) => state.setPage);

  useEffect(() => {
    setPage(puckStarter);
  }, [setPage]);

  return <Editor registry={registry} components={puckComponents} />;
}
