# @designos/renderer-taro

React-compatible renderer for Taro applications. `Render` and `renderTaroPage` translate the canonical DesignOS page tree into React elements whose node types resolve through the host-supplied Taro component map.

Default child nodes are passed as React children; named regions are provided through a `slots` prop. The implementation reuses the stateless element projection in `@designos/renderer-react` and does not import compiler packages.
