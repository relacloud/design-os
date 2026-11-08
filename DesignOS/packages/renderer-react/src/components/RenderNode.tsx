import type { ComponentRegistry, PageNode } from "@designos/core";
import type { ComponentMap } from "../types/component-map";
import { MissingComponent } from "./MissingComponent";

interface RenderNodeProps {
  node: PageNode;
  components: ComponentMap;
  registry?: ComponentRegistry;
  debug?: boolean;
}

export function RenderNode({ node, components, registry, debug }: RenderNodeProps) {
  const Component = components[node.type];
  if (!Component) return <MissingComponent type={node.type} />;

  const manifest = registry?.get(node.type);
  const declaredSlots = manifest?.slots ?? [];
  const legacySlot = declaredSlots.length === 1 &&
    !manifest?.capabilities?.canHaveChildren &&
    node.children.length > 0 &&
    !Object.prototype.hasOwnProperty.call(node.slots ?? {}, declaredSlots[0].name)
    ? declaredSlots[0]
    : undefined;
  const slotNames = new Set([
    ...declaredSlots.map((slot) => slot.name),
    ...Object.keys(node.slots ?? {}),
  ]);
  const renderChildren = (nodes: PageNode[]) => nodes.map((child) => (
    <RenderNode key={child.id} node={child} components={components} registry={registry} debug={debug} />
  ));
  const children = renderChildren(node.children);
  const slots = slotNames.size > 0
    ? Object.fromEntries([...slotNames].map((name) => [
        name,
        renderChildren(legacySlot?.name === name ? node.children : node.slots?.[name] ?? []),
      ]))
    : undefined;

  return (
    <>
      {debug && <div style={{ fontSize: "11px", color: "#999" }}>{node.type}{" • "}{node.id}</div>}
      <Component {...node.props} {...(slots ? { slots } : {})}>
        {children}
      </Component>
    </>
  );
}
