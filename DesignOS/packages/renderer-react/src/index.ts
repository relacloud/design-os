export * from "./components/Render";

export * from "./types/component-map";
export * from "./types/render-props";
export * from "./runtime/runtime-action-context";

export const rendererTarget = { id: "react", kind: "runtime" } as const;
