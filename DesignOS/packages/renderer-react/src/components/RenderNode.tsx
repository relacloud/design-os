import type { ComponentRegistry, PageNode, RuntimeActionDispatcher, RuntimeResolverMap } from "@designos/core";
import type { ComponentMap } from "../types/component-map";
import { MissingComponent } from "./MissingComponent";
import { useResolvedProps } from "../runtime/use-resolved-props";
import { RuntimeActionProvider } from "../runtime/runtime-action-context";

interface RenderNodeProps {
  node: PageNode;
  components: ComponentMap;
  registry?: ComponentRegistry;
  debug?: boolean;
  resolvers?: RuntimeResolverMap;
  dataContext?: unknown;
  resolverRefreshKey?: string | number;
  actionDispatcher?: RuntimeActionDispatcher;
  onResolutionError?: (error: Error, node: PageNode) => void;
  parentId?: string;
  slotName?: string;
}

export function RenderNode({
  node, components, registry, debug, resolvers, dataContext, resolverRefreshKey,
  actionDispatcher, onResolutionError, parentId, slotName,
}: RenderNodeProps) {
  const Component = components[node.type];
  const resolution = useResolvedProps(node, resolvers, dataContext, { parentId, slotName }, resolverRefreshKey, onResolutionError);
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
  const renderChildren = (nodes: PageNode[], childSlotName?: string) => nodes.map((child) => (
    <RenderNode
      key={child.id}
      node={child}
      components={components}
      registry={registry}
      debug={debug}
      resolvers={resolvers}
      dataContext={dataContext}
      resolverRefreshKey={resolverRefreshKey}
      actionDispatcher={actionDispatcher}
      onResolutionError={onResolutionError}
      parentId={node.id}
      slotName={childSlotName}
    />
  ));
  const children = legacySlot ? [] : renderChildren(node.children);
  const slots = slotNames.size > 0
    ? Object.fromEntries([...slotNames].map((name) => [
        name,
        renderChildren(legacySlot?.name === name ? node.children : node.slots?.[name] ?? [], name),
      ]))
    : undefined;

  const renderState = {
    authoredProps: node.props,
    resolvedProps: resolution.resolvedProps,
    status: resolution.status,
    error: resolution.error,
  } as const;

  return (
    <RuntimeActionProvider dispatcher={actionDispatcher} node={{ nodeId: node.id, componentType: node.type, dataContext }}>
      {debug && <div style={{ fontSize: "11px", color: "#999" }}>{node.type}{" • "}{node.id}</div>}
      <Component {...node.props} {...resolution.resolvedProps} designosRuntime={renderState} {...(slots ? { slots } : {})}>
        {children}
      </Component>
    </RuntimeActionProvider>
  );
}
