import { useState } from "react";
import { EditorIcon } from "../EditorIcon";

interface Props {
  components: React.ReactNode;
  layers: React.ReactNode;
}

type Tab = "layers" | "components";

export function Sidebar({ components, layers }: Props) {
  const [tab, setTab] = useState<Tab>("layers");

  return (
    <aside className="dos-sidebar" aria-label="Structure panel">
      <div className="dos-sidebar-tabs" role="tablist" aria-label="Structure tools">
        <button type="button" role="tab" aria-selected={tab === "layers"} aria-pressed={tab === "layers"} onClick={() => setTab("layers")}>
          <EditorIcon name="layers" /><span>Layers</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === "components"} aria-pressed={tab === "components"} onClick={() => setTab("components")}>
          <EditorIcon name="blocks" /><span>Components</span>
        </button>
      </div>
      <div className="dos-sidebar-content">
        {tab === "layers" ? layers : components}
      </div>
    </aside>
  );
}
