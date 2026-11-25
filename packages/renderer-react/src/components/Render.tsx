import { useCallback, useRef } from "react";
import type { RenderProps } from "../types/render-props";
import type { PageNode } from "@designos/core";
import { RuntimeResolutionSessionContext } from "../runtime/render-session";
import { RenderNode } from "./RenderNode";
import { RendererErrorBoundary } from "./RendererErrorBoundary";

export function Render({
  page, design, components, registry, debug, resolvers, dataContext, resolverRefreshKey,
  actionDispatcher, onResolutionError,
}: RenderProps) {
  const session = useRef(new Map()).current;
  const errorHandler = useCallback((error: Error, node: PageNode) => {
    onResolutionError?.(error, node.id, node.type);
  }, [onResolutionError]);
  return (
    <RuntimeResolutionSessionContext.Provider value={session}>
      <RendererErrorBoundary>
        <RenderNode
          node={page.root}
          design={design}
          components={components}
          registry={registry}
          debug={debug}
          resolvers={resolvers}
          dataContext={dataContext}
          resolverRefreshKey={resolverRefreshKey}
          actionDispatcher={actionDispatcher}
          onResolutionError={errorHandler}
        />
      </RendererErrorBoundary>
    </RuntimeResolutionSessionContext.Provider>
  );
}
