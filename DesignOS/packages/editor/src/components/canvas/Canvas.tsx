import {
  useEditorStore
} from "../../store/editor-store";

import {
  EmptyCanvas
} from "./EmptyCanvas";

import {
  CanvasRoot
} from "./CanvasRoot";

import {
  CanvasNode
} from "./CanvasNode";

import {
  PageDocument
} from "@designos/core";

interface Props {
  page: PageDocument;

  components:
    Record<
      string,
      React.ComponentType<any>
    >;
}

export function Canvas({
  page,
  components
}: Props) {
  const selectedNodeId =
    useEditorStore(
      state =>
        state.selectedNodeId
    );

  const viewport =
	  useEditorStore(
	    state =>
	      state.viewport
	  );

  const selectNode =
    useEditorStore(
      state =>
        state.selectNode
    );

  const hasChildren =
    page.root.children
      .length > 0;

  const width =
  	viewport === "desktop"
    ? "100%"
    : viewport === "tablet"
    ? "768px"
    : "375px";

  return (

	  <div
	    style={{
	      display: "flex",

	      justifyContent:
	        "center",

	      padding: 24
	    }}
	  >

	    <div
	      style={{
	        width,

	        transition:
	          "all 0.2s ease"
	      }}
	    >

	      <CanvasRoot>

	        {!hasChildren && (
	          <EmptyCanvas />
	        )}

	        {page.root.children.map(
	          node => (
	            <CanvasNode
	              key={node.id}
	              node={node}
	              components={
	                components
	              }
	              selectedNodeId={
	                selectedNodeId
	              }
	              onSelect={
	                selectNode
	              }
	            />
	          )
	        )}

	      </CanvasRoot>

	    </div>

	  </div>

	);
}