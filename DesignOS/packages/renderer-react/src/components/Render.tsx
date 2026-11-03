import {
  RenderProps
} from "../types/render-props";

import {
  RenderNode
} from "./RenderNode";

import {
  RendererErrorBoundary
} from "./RendererErrorBoundary";

export function Render({
  data,
  components,
  debug
}: RenderProps) {

  return (
    <RendererErrorBoundary>
      <RenderNode
        node={data.root}
        components={
          components
        }
        debug={debug}
      />
    </RendererErrorBoundary>
  );
}