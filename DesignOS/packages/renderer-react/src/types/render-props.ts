import {
  PageDocument
} from "@designos/core";

import {
  ComponentMap
} from "./component-map";

export interface RenderProps {
  data: PageDocument;

  components: ComponentMap;

  debug?: boolean;
}
