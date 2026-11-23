interface Props {
  children: React.ReactNode;
}

export function InspectorPanel({ children }: Props) {
  return (
    <aside className="dos-inspector" aria-label="Properties panel">
      <div className="dos-inspector-head">
        <strong>Properties</strong>
        <span>Selected element</span>
      </div>
      <div className="dos-inspector-content">{children}</div>
    </aside>
  );
}
