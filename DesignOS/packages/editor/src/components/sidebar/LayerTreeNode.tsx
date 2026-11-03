import {
  PageNode
} from "@designos/core";

import {
  useEditorStore
} from "../../store/editor-store";

interface Props {
  node: PageNode;

  depth?: number;
}

export function LayerTreeNode({
  node,
  depth = 0
}: Props) {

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

  const selected =
    selectedNodeId ===
    node.id;

  return (
    <>
      <div
        onClick={() =>
          selectNode(
            node.id
          )
        }
        style={{
          display: "flex",

          alignItems:
            "center",

          gap: 8,

          padding:
            "8px 12px",

          paddingLeft:
            12 +
            depth * 20,

          marginBottom: 2,

          borderRadius: 6,

          cursor:
            "pointer",

          background:
            selected
              ? "#eef2ff"
              : "transparent"
        }}
      >
        <div
          style={{
            flex: 1,

            fontSize: 14,

            overflow:
              "hidden",

            textOverflow:
              "ellipsis"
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
          style={{
            border:
              "1px solid #d1d5db",

            background:
              "#ffffff",

            borderRadius: 4,

            width: 24,

            height: 24,

            cursor:
              "pointer"
          }}
          title="Duplicate"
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
          style={{
            border:
              "1px solid #d1d5db",

            background:
              "#ffffff",

            borderRadius: 4,

            width: 24,

            height: 24,

            cursor:
              "pointer",

            color:
              "#dc2626"
          }}
          title="Delete"
        >
          ×
        </button>
      </div>

      {node.children.map(
        child => (
          <LayerTreeNode
            key={child.id}
            node={child}
            depth={
              depth + 1
            }
          />
        )
      )}
    </>
  );
}