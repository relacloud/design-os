import { ComponentMap }
from "../types/component-map";

export function resolveComponent(
  components: ComponentMap,
  type: string
) {

  return components[type];
}