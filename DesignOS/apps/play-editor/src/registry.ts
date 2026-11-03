import {ComponentRegistry} from "@designos/core";

const registry = new ComponentRegistry();

registry.register({
  type: "Hero",
  displayName: "Hero",
  category: "Marketing",
  capabilities: {
    canHaveChildren: false
  },
  fields: [
    {
      name: "title",
      label: "Title",
      type: "text",
      defaultValue:
        "Welcome to Design OS"
    },
    {
      name: "subtitle",
      label: "Subtitle",
      type: "textarea"
    }
  ]
});

registry.register({
  type: "Button",
  displayName: "Button",
  category: "Interactive",
  fields: [
    {
      name: "text",
      label: "Text",
      type: "text",
      defaultValue:
        "Click Me"
    }
  ]
});

registry.register({
  type: "Section",
  displayName: "Section",
  category: "Layout",
  capabilities: {
    canHaveChildren: true
  },
  fields: [
    {
      name: "background",
      label: "Background",
      type: "color",
      defaultValue:
        "#ffffff"
    }
  ]
});

export default registry;