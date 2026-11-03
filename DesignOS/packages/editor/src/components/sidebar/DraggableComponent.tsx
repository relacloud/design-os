import {
  useDraggable
} from "@dnd-kit/core";

interface Props {
  type: string;

  label: string;
}

export function DraggableComponent({
  type,
  label
}: Props) {

  const {
    attributes,
    listeners,
    setNodeRef,
    transform
  } = useDraggable({
    id: type,

    data: {
      type
    }
  });

  return (

    <div

      ref={setNodeRef}

      {...listeners}

      {...attributes}

      style={{
        border:
          "1px solid #ddd",

        padding: 12,

        marginBottom: 8,

        cursor: "grab",

        transform:
          transform
            ? `translate3d(
                ${transform.x}px,
                ${transform.y}px,
                0
              )`
            : undefined
      }}

    >
      {label}
    </div>

  );
}