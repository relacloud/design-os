export * from "./components/Render";

export * from "./types/component-map";
export * from "./types/render-props";
export * from "./runtime/runtime-action-context";
export * from "./utils/render-page-react";
export * from "./utils/design-style";

export const rendererTarget = { id: "react", kind: "runtime" } as const;
