import type { ComponentRegistry, PageDocument } from "@designos/core";
import type { ComponentMap } from "./component-map";

export interface RenderProps {
  data: PageDocument;
  components: ComponentMap;
  registry?: ComponentRegistry;
  debug?: boolean;
}
