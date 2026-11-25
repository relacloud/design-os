import type { ComponentRegistry, DesignDocument, PageDocument, RuntimeActionDispatcher, RuntimeResolverMap } from "@designos/core";
import type { ComponentMap } from "./component-map";

export interface RenderProps {
  page: PageDocument;
  design: DesignDocument;
  components: ComponentMap;
  registry?: ComponentRegistry;
  debug?: boolean;
  /** Optional host-owned derived-data resolver map. */
  resolvers?: RuntimeResolverMap;
  /** Request-scoped context; never serialized into PageDocument. */
  dataContext?: unknown;
  /** Change this key to force a resolver pass (e.g. explicit refresh). */
  resolverRefreshKey?: string | number;
  /** Host integration boundary for forms/navigation/analytics; not authored page data. */
  actionDispatcher?: RuntimeActionDispatcher;
  onResolutionError?: (error: Error, nodeId: string, componentType: string) => void;
}
