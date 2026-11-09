import { createContext, useCallback, useContext, useRef, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";

interface Props {
  children: React.ReactNode;
  onDragEnd(event: DragEndEvent): void;
}

const PreviewPointerEventsContext = createContext(false);

export function useDisablePreviewPointerEvents() {
  return useContext(PreviewPointerEventsContext);
}

export function EditorDndProvider({ children, onDragEnd }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );
  const [disablePreviewPointerEvents, setDisablePreviewPointerEvents] = useState(false);
  const dragOriginDocument = useRef<Document | null>(null);

  const collisionDetection = useCallback<CollisionDetection>((args) => {
    const originDocument = dragOriginDocument.current;
    const hostDocument = originDocument?.defaultView?.frameElement?.ownerDocument ?? originDocument;
    const startedInHost = Boolean(originDocument && hostDocument === originDocument);
    if (!startedInHost) return rectIntersection(args);

    const droppableRects = new Map(args.droppableRects);
    for (const container of args.droppableContainers) {
      const element = container.node.current;
      const rect = droppableRects.get(container.id);
      if (!element || !rect || element.ownerDocument === hostDocument) continue;
      const frame = element.ownerDocument.defaultView?.frameElement;
      if (!frame) continue;
      const frameRect = frame.getBoundingClientRect();
      droppableRects.set(container.id, {
        ...rect,
        top: rect.top + frameRect.top,
        bottom: rect.bottom + frameRect.top,
        left: rect.left + frameRect.left,
        right: rect.right + frameRect.left,
      });
    }

    return rectIntersection({ ...args, droppableRects });
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    const eventTarget = event.activatorEvent.target as Node | null;
    const originDocument = eventTarget?.ownerDocument ?? document;
    dragOriginDocument.current = originDocument;
    setDisablePreviewPointerEvents(!originDocument.defaultView?.frameElement);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    dragOriginDocument.current = null;
    setDisablePreviewPointerEvents(false);
    onDragEnd(event);
  };

  const handleDragCancel = () => {
    dragOriginDocument.current = null;
    setDisablePreviewPointerEvents(false);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <PreviewPointerEventsContext.Provider value={disablePreviewPointerEvents}>
        {children}
      </PreviewPointerEventsContext.Provider>
    </DndContext>
  );
}
