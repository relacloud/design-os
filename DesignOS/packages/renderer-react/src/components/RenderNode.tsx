import {
  PageNode
} from "@designos/core";

import {
  ComponentMap
} from "../types/component-map";

import {
  MissingComponent
} from "./MissingComponent";

interface RenderNodeProps {
  node: PageNode;

  components: ComponentMap;

  debug?: boolean;
}

export function RenderNode({
  node,
  components,
  debug
}: RenderNodeProps) {

  const Component =
    components[node.type];

  if (!Component) {
    return (
      <MissingComponent
        type={node.type}
      />
    );
  }

  const children =
    node.children.map(
      child => (
        <RenderNode
          key={child.id}
          node={child}
          components={
            components
          }
          debug={debug}
        />
      )
    );

  return (
    <>
      {debug && (
        <div
          style={{
            fontSize:
              "11px",
            color:
              "#999"
          }}
        >
          {node.type}
          {" • "}
          {node.id}
        </div>
      )}

      <Component
        {...node.props}
      >
        {children}
      </Component>
    </>
  );
}