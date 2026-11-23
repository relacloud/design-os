import type { ComponentMap } from "@designos/renderer-react";
import generatedComponents from "./generated/openpage/react/components";

/** Framework-specific component map emitted from the neutral DesignOS project at build/dev time. */
export const reactComponents = generatedComponents as ComponentMap;
