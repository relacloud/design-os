interface MissingComponentProps {
  type: string;
}

export function MissingComponent({
  type
}: MissingComponentProps) {

  return (
    <div
      style={{
        padding: "12px",
        border: "1px solid red",
        background: "#fff4f4",
        color: "#cc0000"
      }}
    >
      Missing Component:
      <strong>
        {" "}
        {type}
      </strong>
    </div>
  );
}