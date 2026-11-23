import type { ComponentRegistry, PageNode } from "@designos/core";
import { SelectableNode } from "./SelectableNode";
import { SlotDropTarget } from "../dnd/SlotDropTarget";

interface Props {
  node: PageNode;
  registry: ComponentRegistry;
  components: Record<string, React.ComponentType<any>>;
  selectedNodeId?: string;
  onSelect(nodeId: string): void;
  preview?: boolean;
}

export function CanvasNode({ node, registry, components, selectedNodeId, onSelect, preview = false }: Props) {
  const Component = components[node.type];
  if (!Component) {
    return <div style={{ padding: 12, border: "1px solid red", color: "red" }}>Missing Component: {node.type}</div>;
  }

  const declaredSlots = registry.get(node.type)?.slots ?? [];
  const slotNames = new Set([...declaredSlots.map((slot) => slot.name), ...Object.keys(node.slots ?? {})]);
  const renderChildren = (nodes: PageNode[]) => nodes.map((child) => (
    <CanvasNode
      key={child.id}
      node={child}
      registry={registry}
      components={components}
      selectedNodeId={selectedNodeId}
      onSelect={onSelect}
      preview={preview}
    />
  ));
  const children = renderChildren(node.children);
  const slots = slotNames.size > 0
    ? Object.fromEntries([...slotNames].map((name) => [name, renderChildren(node.slots?.[name] ?? [])]))
    : undefined;

  return (
    <SelectableNode selected={selectedNodeId === node.id} label={node.type} onSelect={() => onSelect(node.id)} preview={preview}>
      <Component {...node.props} {...(slots ? { slots } : {})}>{children}</Component>
      {!preview && declaredSlots.map((slot) => (
        <SlotDropTarget
          key={slot.name}
          parentId={node.id}
          slotName={slot.name}
          label={slot.label}
          count={node.slots?.[slot.name]?.length ?? 0}
        />
      ))}
    </SelectableNode>
  );
}
