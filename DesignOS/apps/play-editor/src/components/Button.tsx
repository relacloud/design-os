interface ButtonProps {
  text: string;
}

export function Button({
  text
}: ButtonProps) {
  return (
    <button
      style={{
        padding:
          "12px 20px"
      }}
    >
      {text}
    </button>
  );
}