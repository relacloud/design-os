interface Props {
  title: string;

  children: React.ReactNode;
}

export function FieldGroup({
  title,
  children
}: Props) {
  return (
    <div
      style={{
        marginBottom: 24
      }}
    >
      <div
        style={{
          fontSize: 12,

          fontWeight: 700,

          textTransform:
            "uppercase",

          color: "#6b7280",

          marginBottom: 12,

          paddingBottom: 8,

          borderBottom:
            "1px solid #e5e7eb"
        }}
      >
        {title}
      </div>

      {children}
    </div>
  );
}