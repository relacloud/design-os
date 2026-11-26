import type { DesignDocument } from "@designos/core";
import { createDesignRuntime } from "@designos/renderer-core";

/** Convert a DesignDocument into the standard custom-property style record. */
export function designStyle(design: DesignDocument): Record<string, string> {
  return createDesignRuntime(design).cssVariables();
}
