# @designos/renderer-react-native

React Native renderer for DesignOS `PageDocument`. `Render` and `renderReactNativePage` map node types through a host-supplied component map, so applications can register their native `View`, `Text`, and custom components without the renderer importing or owning those components.

Named page regions are provided through a `slots` prop, while default children are passed as React children. The shared projection is stateless and supports the optional core registry's legacy single-slot rule. React Native itself is an optional peer for type/runtime compatibility; the app supplies its native component implementations.
