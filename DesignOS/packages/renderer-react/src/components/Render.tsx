import type { RenderProps } from "../types/render-props";
import { RenderNode } from "./RenderNode";
import { RendererErrorBoundary } from "./RendererErrorBoundary";

export function Render({ data, components, registry, debug }: RenderProps) {
  return (
    <RendererErrorBoundary>
      <RenderNode node={data.root} components={components} registry={registry} debug={debug} />
    </RendererErrorBoundary>
  );
}
