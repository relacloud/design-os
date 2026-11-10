# @designos/renderer-stencil

DOM runtime renderer for DesignOS pages whose Stencil components are registered as custom elements. `renderStencilPage` creates a fragment and `mountStencilPage` mounts it; map authored component names to Stencil tag names.

Named slots use native slot attributes. The host must load/register Stencil custom elements before mounting; the adapter does not bundle Stencil or compile Stencil component source.
