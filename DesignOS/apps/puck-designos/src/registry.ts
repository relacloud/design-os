import { ComponentRegistry } from "@designos/core";

const registry = new ComponentRegistry();

const text = (name: string, label = name, defaultValue = "") => ({ name, label, type: "text", defaultValue });
const textarea = (name: string, label = name, defaultValue = "") => ({ name, label, type: "textarea", defaultValue });
const select = (name: string, label: string, defaultValue: string, options: string[]) => ({ name, label, type: "select", defaultValue, options: options.map((value) => ({ label: value, value })) });
const number = (name: string, label: string, defaultValue = 0) => ({ name, label, type: "number", defaultValue });

registry.register({ type: "Heading", displayName: "Heading", category: "Typography", fields: [textarea("text", "Text", "Heading"), select("level", "Level", "2", ["1", "2", "3", "4", "5", "6"]), select("size", "Size", "xxl", ["xxxl", "xxl", "xl", "l", "m", "s", "xs"]), select("align", "Align", "left", ["left", "center", "right"]) ] as any });
registry.register({ type: "Text", displayName: "Text", category: "Typography", fields: [textarea("text", "Text", "Text"), select("size", "Size", "m", ["s", "m"]), select("color", "Color", "default", ["default", "muted"]), select("align", "Align", "left", ["left", "center", "right"]), text("maxWidth", "Max width", "") ] as any });
registry.register({ type: "RichText", displayName: "Rich Text", category: "Typography", fields: [textarea("richtext", "HTML content", "<h2>Heading</h2><p>Body</p>")] as any });
registry.register({ type: "Button", displayName: "Button", category: "Interactive", fields: [text("label", "Label", "Button"), text("href", "Link", "#"), select("variant", "Variant", "primary", ["primary", "secondary"]) ] as any });
registry.register({ type: "Hero", displayName: "Hero", category: "Content", fields: [textarea("title", "Title", "This page was built with Puck"), textarea("description", "Description", "<p>Bring your own components and make site changes instantly.</p>"), select("align", "Align", "left", ["left", "center"]), text("padding", "Vertical padding", "96px"), { name: "buttons", label: "Buttons", type: "array", defaultValue: [{ label: "Get started", href: "#", variant: "primary" }], item: { name: "button", label: "Button", type: "object", fields: [text("label", "Label", "Button"), text("href", "Link", "#"), select("variant", "Variant", "primary", ["primary", "secondary"]) ] } } ] as any });
registry.register({ type: "Card", displayName: "Card", category: "Content", fields: [text("title", "Title", "Card title"), textarea("description", "Description", "Card description"), text("icon", "Icon", "✦"), select("mode", "Mode", "flat", ["flat", "card"]) ] as any });
registry.register({ type: "Grid", displayName: "Grid", category: "Layout", capabilities: { canHaveChildren: true }, fields: [number("numColumns", "Columns", 3), number("gap", "Gap", 24)] as any });
registry.register({ type: "Flex", displayName: "Flex", category: "Layout", capabilities: { canHaveChildren: true }, fields: [select("direction", "Direction", "row", ["row", "column"]), select("justifyContent", "Justify", "start", ["start", "center", "end"]), number("gap", "Gap", 24), select("wrap", "Wrap", "wrap", ["wrap", "nowrap"])] as any });
registry.register({ type: "Space", displayName: "Space", category: "Layout", fields: [select("size", "Size", "24px", ["8px", "16px", "24px", "40px", "64px", "96px", "120px"]), select("directions", "Direction", "vertical", ["vertical", "horizontal"]) ] as any });
registry.register({ type: "Stats", displayName: "Stats", category: "Content", fields: [{ name: "items", label: "Items", type: "array", defaultValue: [{ title: "Users reached", description: "20M+" }], item: { name: "stat", label: "Stat", type: "object", fields: [text("title", "Title", "Stat"), text("description", "Value", "1,000")] } }] as any });
registry.register({ type: "Logos", displayName: "Logos", category: "Content", fields: [{ name: "logos", label: "Logos", type: "array", defaultValue: [{ alt: "Brand", imageUrl: "" }], item: { name: "logo", label: "Logo", type: "object", fields: [text("alt", "Label", "Brand"), text("imageUrl", "Image URL", "")] } }] as any });
registry.register({ type: "Template", displayName: "Template", category: "Layout", capabilities: { canHaveChildren: true }, fields: [] });

export default registry;
