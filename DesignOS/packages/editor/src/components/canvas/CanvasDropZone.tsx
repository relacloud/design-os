import {
  useDroppable
} from "@dnd-kit/core";

interface Props {
  children:
    React.ReactNode;
}

export function CanvasDropZone({
  children
}: Props) {

  const {
    setNodeRef,
    isOver
  } = useDroppable({
    id: "canvas-root"
  });

  return (

    <div

      ref={setNodeRef}

      style={{
        minHeight: 500,

        background:
          isOver
            ? "#f3f6ff"
            : "#fff"
      }}

    >
      {children}
    </div>

  );
}