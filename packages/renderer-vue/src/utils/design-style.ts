import type { CSSProperties } from "vue";
import type { DesignDocument } from "@designos/core";
import { createDesignRuntime } from "@designos/renderer-core";

/** Convert a DesignDocument into the standard Vue style binding vocabulary. */
export function designStyle(design: DesignDocument): CSSProperties {
  return createDesignRuntime(design).cssVariables() as CSSProperties;
}
