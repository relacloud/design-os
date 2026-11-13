import { useState } from "react";
import type { DragEndEvent } from "@dnd-kit/core";
import { ComponentRegistry, createNodeFromManifest, findNode } from "@designos/core";
import type { PageNode } from "@designos/core";
import { EditorStyleBoundary } from "./EditorStyleBoundary";
import { useEditorStore } from "../store/editor-store";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";
import { useAutosave } from "../hooks/useAutosave";
import { useRestorePage } from "../hooks/useRestorePage";
import { EditorDndProvider } from "./dnd/DndProvider";
import { getSlotDropError, getSourceSlotRemovalError } from "./dnd/validate-slot-drop";
import { Toolbar } from "./toolbar/Toolbar";
import { Sidebar } from "./layout/Sidebar";
import { MainPanel } from "./layout/MainPanel";
import { InspectorPanel } from "./layout/InspectorPanel";
import { EditorLayout } from "./layout/EditorLayout";
import { ComponentLibrary } from "./sidebar/ComponentLibrary";
import { LayersPanel } from "./sidebar/LayersPanel";
import { Canvas } from "./canvas/Canvas";
import { JsonDrawer } from "./json/JsonDrawer";
import { PropertyPanel } from "./inspector/PropertyPanel";
import { downloadSavedPage } from "../utils/storage";
import type { EditorPreviewOptions } from "../types/editor-preview";
import type { PagePublisher } from "../types/page-publisher";
import type { PageHistoryPersistence } from "../types/page-history";
import { useHistoryPersistence } from "../hooks/useHistoryPersistence";
import { HistoryDrawer } from "./history/HistoryDrawer";
import { PageAssistant } from "./assistant/PageAssistant";
import type { PageAgent, PageAgentPermissions } from "../types/page-agent";

interface EditorBaseProps {
  registry: ComponentRegistry;
  components: Record<string, React.ComponentType<any>>;
  preview?: EditorPreviewOptions;
  /** Isolate editor chrome from host application styles. Defaults to true. */
  isolateStyles?: boolean;
  history?: PageHistoryPersistence;
  agent?: PageAgent;
  agentPermissions?: PageAgentPermissions;
}

export type EditorProps = EditorBaseProps & (
  | { publisher: PagePublisher; pageId: string; expectedRevision?: string }
  | { publisher?: undefined; pageId?: string; expectedRevision?: string }
);

interface EditorContentProps {
  registry: ComponentRegistry;
  components: Record<string, React.ComponentType<any>>;
  preview?: EditorPreviewOptions;
  publisher?: PagePublisher;
  pageId?: string;
  expectedRevision?: string;
  history?: PageHistoryPersistence;
  agent?: PageAgent;
  agentPermissions?: PageAgentPermissions;
}

interface NodeDragData {
  kind: "node";
  nodeId: string;
  parentId: string;
  slotName?: string;
  index: number;
}
interface ComponentDragData { kind: "component"; componentType: string }
interface ChildrenDropData { kind: "children"; parentId: string }
interface SlotDropData { kind: "slot"; parentId: string; slotName: string }
type DragData = NodeDragData | ComponentDragData | ChildrenDropData | SlotDropData;

function canHaveGenericChildren(root: PageNode, registry: ComponentRegistry, parentId: string): boolean {
  if (parentId === root.id) return true;
  const parent = findNode(root, parentId)?.node;
  return Boolean(parent && registry.get(parent.type)?.capabilities?.canHaveChildren);
}

function EditorContent({ registry, components, preview, publisher, pageId, expectedRevision, history, agent, agentPermissions }: EditorContentProps) {
  const previewMode = useEditorStore((state) => state.previewMode);
  useKeyboardShortcuts(!previewMode);
  const restore = useRestorePage(registry);
  const restoreStatus = restore.status;
  useAutosave(restoreStatus === "ready", registry);
  useHistoryPersistence({ pageId, history, enabled: restoreStatus === "ready" });

  const page = useEditorStore((state) => state.page);
  const addNode = useEditorStore((state) => state.addNode);
  const jsonDrawerOpen = useEditorStore((state) => state.jsonDrawerOpen);
  const [dragMessage, setDragMessage] = useState("");

  const handleAdd = (componentType: string) => {
    const node = createNodeFromManifest(registry.getOrThrow(componentType));
    addNode(page.root.id, node);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!event.over) return;
    const source = event.active.data.current as DragData | undefined;
    const target = event.over.data.current as DragData | undefined;
    if (!source || !target) return;
    const root = useEditorStore.getState().page.root;
    const state = useEditorStore.getState();

    const addToTarget = (node: PageNode, parentId: string, slotName?: string) => {
      if (slotName) {
        const error = getSlotDropError(root, registry, parentId, slotName, node.type);
        if (error) setDragMessage(error);
        else state.addNode(parentId, node, slotName);
      } else if (canHaveGenericChildren(root, registry, parentId)) {
        state.addNode(parentId, node);
      } else {
        setDragMessage("This component does not accept generic children.");
      }
    };

    if (source.kind === "component") {
      const node = createNodeFromManifest(registry.getOrThrow(source.componentType));
      if (target.kind === "children") addToTarget(node, target.parentId);
      else if (target.kind === "slot") addToTarget(node, target.parentId, target.slotName);
      else if (target.kind === "node") addToTarget(node, target.parentId, target.slotName);
      return;
    }

    if (source.kind !== "node") return;
    if (target.kind === "node" && source.nodeId === target.nodeId) return;
    if (target.kind === "children") {
      const sourceError = getSourceSlotRemovalError(root, registry, source);
      if (sourceError) setDragMessage(sourceError);
      else if (!canHaveGenericChildren(root, registry, target.parentId)) setDragMessage("This component does not accept generic children.");
      else state.moveNode(source.nodeId, target.parentId);
      return;
    }
    if (target.kind === "slot") {
      const moving = findNode(root, source.nodeId)?.node;
      if (!moving) return;
      const error = getSlotDropError(root, registry, target.parentId, target.slotName, moving.type, source);
      if (error) setDragMessage(error);
      else state.moveNode(source.nodeId, target.parentId, target.slotName);
      return;
    }
    if (target.kind === "node") {
      if (source.parentId === target.parentId && source.slotName === target.slotName) {
        state.reorderNode(target.parentId, source.index, target.index, target.slotName);
        return;
      }
      const moving = findNode(root, source.nodeId)?.node;
      if (!moving) return;
      if (target.slotName) {
        const error = getSlotDropError(root, registry, target.parentId, target.slotName, moving.type, source);
        if (error) setDragMessage(error);
        else state.moveNode(source.nodeId, target.parentId, target.slotName);
      } else {
        const sourceError = getSourceSlotRemovalError(root, registry, source);
        if (sourceError) setDragMessage(sourceError);
        else if (!canHaveGenericChildren(root, registry, target.parentId)) setDragMessage("This component does not accept generic children.");
        else state.moveNode(source.nodeId, target.parentId);
      }
    }
  };

  return (
    <>
      <Toolbar publisher={publisher} pageId={pageId} expectedRevision={expectedRevision} agent={agent} />
      {restoreStatus === "blocked" && (
        <div role="alert" style={{ padding: "10px 16px", background: "#fff7ed", color: "#7c2d12", borderBottom: "1px solid #fdba74" }}>
          Saved page could not be safely restored. The original data is preserved and autosave is disabled.
          <button type="button" onClick={downloadSavedPage} style={{ marginLeft: 12 }}>Download saved data</button>
          <button type="button" onClick={() => {
            if (window.confirm("Discard the preserved saved page and start with a blank page? This cannot be undone.")) {
              restore.startFreshAfterDiscardingSavedData();
            }
          }} style={{ marginLeft: 8 }}>Discard saved data and start fresh</button>
        </div>
      )}
      <EditorDndProvider onDragEnd={handleDragEnd}>
        {dragMessage && <div role="status" aria-live="polite" style={{ position: "fixed", top: 64, left: "50%", transform: "translateX(-50%)", zIndex: 1000, padding: "8px 12px", borderRadius: 6, background: "#7f1d1d", color: "white" }}>{dragMessage}</div>}
        <EditorLayout
          sidebar={!previewMode && (
            <Sidebar
              components={<ComponentLibrary registry={registry} onAdd={handleAdd} />}
              layers={<LayersPanel registry={registry} />}
            />
          )}
          canvas={(
            <MainPanel>
              <Canvas page={page} registry={registry} components={components} preview={preview} previewMode={previewMode} />
              {!previewMode && jsonDrawerOpen && <JsonDrawer registry={registry} />}
            </MainPanel>
          )}
          inspector={!previewMode && (
            <InspectorPanel>
              <PropertyPanel registry={registry} />
            </InspectorPanel>
          )}
        />
      </EditorDndProvider>
      <HistoryDrawer />
      {agent && <PageAssistant agent={agent} registry={registry} pageId={pageId} permissions={agentPermissions} baseRevision={expectedRevision} />}
    </>
  );
}

export function Editor({ isolateStyles = true, ...props }: EditorProps) {
  const content = <EditorContent {...props} />;
  return isolateStyles ? <EditorStyleBoundary>{content}</EditorStyleBoundary> : content;
}
