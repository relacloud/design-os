import type { ComponentRegistry, DesignDocument, PageNode, RuntimeActionDispatcher, RuntimeResolverMap } from "@designos/core";
import { resolveNodeComposition } from "@designos/renderer-core";
import type { ComponentMap } from "../types/component-map";
import { MissingComponent } from "./MissingComponent";
import { useResolvedProps } from "../runtime/use-resolved-props";
import { RuntimeActionProvider } from "../runtime/runtime-action-context";

interface RenderNodeProps {
  node: PageNode;
  design: DesignDocument;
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
  node, design, components, registry, debug, resolvers, dataContext, resolverRefreshKey,
  actionDispatcher, onResolutionError, parentId, slotName,
}: RenderNodeProps) {
  const Component = components[node.type];
  const resolution = useResolvedProps(node, resolvers, dataContext, { parentId, slotName }, resolverRefreshKey, onResolutionError);
  if (!Component) return <MissingComponent type={node.type} />;

  const composition = resolveNodeComposition(node, registry);
  const renderChildren = (nodes: PageNode[], childSlotName?: string) => nodes.map((child) => (
    <RenderNode
      key={child.id}
      node={child}
      design={design}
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
  const children = renderChildren(composition.children);
  const slots = Object.keys(composition.slots).length > 0
    ? Object.fromEntries(Object.entries(composition.slots).map(([name, nodes]) => [name, renderChildren(nodes, name)]))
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
      <Component {...node.props} {...resolution.resolvedProps} design={design} designosRuntime={renderState} {...(slots ? { slots } : {})}>
        {children}
      </Component>
    </RuntimeActionProvider>
  );
}
