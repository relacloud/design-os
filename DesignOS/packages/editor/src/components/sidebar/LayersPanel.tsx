import {
  DndContext,
  closestCenter
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";

import type {
  DragEndEvent
} from "@dnd-kit/core";

import {
  useEditorStore
} from "../../store/editor-store";

import {
  SortableLayerNode
} from "./SortableLayerNode";

export function LayersPanel() {

  const page =
    useEditorStore(
      state =>
        state.page
    );

  const reorderNode =
    useEditorStore(
      state =>
        state.reorderNode
    );

  const nodes =
    page.root.children;

  function handleDragEnd(
    event: DragEndEvent
  ) {

    const {
      active,
      over
    } = event;

    if (
      !over ||
      active.id ===
      over.id
    ) {
      return;
    }

    const sourceIndex =
      nodes.findIndex(
        node =>
          node.id ===
          active.id
      );

    const targetIndex =
      nodes.findIndex(
        node =>
          node.id ===
          over.id
      );

    if (
      sourceIndex < 0 ||
      targetIndex < 0
    ) {
      return;
    }

    reorderNode(
      "root",
      sourceIndex,
      targetIndex
    );
  }

  return (
    <div
      style={{
        padding: 12
      }}
    >
      <h3>
        Layers
      </h3>

      <DndContext
        collisionDetection={
          closestCenter
        }
        onDragEnd={
          handleDragEnd
        }
      >
        <SortableContext
          items={
            nodes.map(
              node =>
                node.id
            )
          }
          strategy={
            verticalListSortingStrategy
          }
        >
          {nodes.map(
            node => (
              <SortableLayerNode
                key={node.id}
                node={node}
              />
            )
          )}
        </SortableContext>
      </DndContext>

      {nodes.length ===
        0 && (
        <div>
          No layers
        </div>
      )}
    </div>
  );
}