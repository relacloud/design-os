import type { PageDocument, PageNode } from "@designos/core";

const leaf = (id: string, type: string, props: Record<string, unknown>): PageNode => ({ id, type, props, children: [] });
const group = (id: string, type: string, props: Record<string, unknown>, children: PageNode[]): PageNode => ({ id, type, props, children });

export const puckStarter: PageDocument = {
  version: "1.0.0",
  meta: { title: "Puck Demo in DesignOS" },
  root: {
    id: "root",
    type: "Page",
    props: {},
    children: [
      leaf("hero", "Hero", { title: "This page was built with Puck", description: "<p>Puck is a self-hosted visual editor for React. Bring your own components and make site changes instantly, without a deploy.</p>", buttons: [{ label: "Visit GitHub", href: "#", variant: "primary" }, { label: "Edit this page", href: "#", variant: "secondary" }], padding: "96px", align: "left" }),
      leaf("space-1", "Space", { size: "64px", directions: "vertical" }),
      leaf("heading-1", "Heading", { align: "center", level: "2", text: "Drag-and-drop your own React components", size: "xxl" }),
      leaf("space-2", "Space", { size: "16px", directions: "vertical" }),
      leaf("text-1", "Text", { align: "center", text: "Configure Puck with your own components to make changes to marketing pages without a developer.", size: "m", color: "muted", maxWidth: "916px" }),
      leaf("space-3", "Space", { size: "40px", directions: "vertical" }),
      group("grid-1", "Grid", { gap: 24, numColumns: 3 }, [
        leaf("card-1", "Card", { title: "Built for content teams", description: "Make content changes without a developer or breaking the UI.", icon: "✎", mode: "flat" }),
        leaf("card-2", "Card", { title: "Easy to integrate", description: "Bring your own React components using a familiar API.", icon: "⌘", mode: "flat" }),
        leaf("card-3", "Card", { title: "No vendor lock-in", description: "Keep your content and deployment under your control.", icon: "◈", mode: "flat" }),
      ]),
      leaf("space-4", "Space", { size: "96px", directions: "vertical" }),
      leaf("heading-2", "Heading", { align: "center", level: "2", text: "The numbers", size: "xxl" }),
      leaf("space-5", "Space", { size: "16px", directions: "vertical" }),
      leaf("text-2", "Text", { align: "center", text: "This page demonstrates Puck's custom component library maintained as structured DesignOS data.", size: "m", color: "muted", maxWidth: "916px" }),
      leaf("space-6", "Space", { size: "64px", directions: "vertical" }),
      leaf("stats-1", "Stats", { items: [{ title: "Users reached", description: "20M+" }, { title: "Cost savings", description: "$1.5M" }, { title: "Components", description: "12" }, { title: "Deploys avoided", description: "∞" }] }),
      leaf("space-7", "Space", { size: "96px", directions: "vertical" }),
      leaf("heading-3", "Heading", { align: "center", level: "2", text: "Extending Puck", size: "xxl" }),
      leaf("space-8", "Space", { size: "16px", directions: "vertical" }),
      leaf("text-3", "Text", { align: "center", text: "Puck can be extended with layout, typography, interactive, and content blocks. In this version, DesignOS owns the page tree and editing workflow.", size: "m", color: "muted", maxWidth: "916px" }),
    ],
  },
};
