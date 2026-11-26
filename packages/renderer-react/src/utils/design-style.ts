import type { CSSProperties } from "react";
import type { DesignDocument } from "@designos/core";
import { createDesignRuntime } from "@designos/renderer-core";

/** Convert a DesignDocument into the standard React inline style vocabulary. */
export function designStyle(design: DesignDocument): CSSProperties {
  return createDesignRuntime(design).cssVariables() as CSSProperties;
}
