import {
  PageNode
} from "@designos/core";

import {
  SelectableNode
} from "./SelectableNode";

interface Props {
  node: PageNode;

  components:
    Record<
      string,
      React.ComponentType<any>
    >;

  selectedNodeId?: string;

  onSelect(
    nodeId: string
  ): void;
}

export function CanvasNode({
  node,
  components,
  selectedNodeId,
  onSelect
}: Props) {
  const Component =
    components[node.type];

  if (!Component) {
    return (
      <div
        style={{
          padding: 12,

          border:
            "1px solid red",

          color: "red"
        }}
      >
        Missing Component:
        {" "}
        {node.type}
      </div>
    );
  }

  const renderedChildren =
    node.children.map(
      child => (
        <CanvasNode
          key={child.id}
          node={child}
          components={
            components
          }
          selectedNodeId={
            selectedNodeId
          }
          onSelect={
            onSelect
          }
        />
      )
    );

  return (
    <SelectableNode
	  selected={
	    selectedNodeId === node.id
	  }
	  label={node.type}
	  onSelect={() =>
	    onSelect(node.id)
	  }
	>
	  <Component {...node.props}>
	    {renderedChildren}
	  </Component>
	</SelectableNode>
  );
}