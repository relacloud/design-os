import {
  CSS
} from "@dnd-kit/utilities";

import {
  useSortable
} from "@dnd-kit/sortable";

import {
  PageNode
} from "@designos/core";

import {
  useEditorStore
} from "../../store/editor-store";

interface Props {
  node: PageNode;
}

export function SortableLayerNode({
  node
}: Props) {

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition
  } = useSortable({
    id: node.id
  });

  const selectedNodeId =
    useEditorStore(
      state =>
        state.selectedNodeId
    );

  const selectNode =
    useEditorStore(
      state =>
        state.selectNode
    );

  const duplicateNode =
    useEditorStore(
      state =>
        state.duplicateNode
    );

  const removeNode =
    useEditorStore(
      state =>
        state.removeNode
    );

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() =>
        selectNode(
          node.id
        )
      }
      style={{
        transform:
          CSS.Transform.toString(
            transform
          ),

        transition,

        display: "flex",

        alignItems:
          "center",

        gap: 8,

        padding: 8,

        marginBottom: 4,

        borderRadius: 6,

        cursor: "grab",

        background:
          selectedNodeId ===
          node.id
            ? "#eef2ff"
            : "#ffffff",

        border:
          "1px solid #e5e7eb"
      }}
    >
      <div
        style={{
          flex: 1
        }}
      >
        {node.type}
      </div>

      <button
        onClick={e => {

          e.stopPropagation();

          duplicateNode(
            node.id
          );

        }}
      >
        +
      </button>

      <button
        onClick={e => {

          e.stopPropagation();

          removeNode(
            node.id
          );

        }}
      >
        ×
      </button>
    </div>
  );
}