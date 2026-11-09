import type { PageDocument, PageNode } from "@designos/core";

const node = (id: string, type: string, variant: string, props: Record<string, unknown>): PageNode => ({
  id,
  type,
  props: { variant, ...props },
  children: [],
});

export const openPageStarter: PageDocument = {
  version: "1.0.0",
  meta: { title: "OpenPage Starter" },
  root: {
    id: "root",
    type: "Page",
    props: {},
    children: [
      node("block-navbar", "navbar", "default", { logo: "OpenPage", links: ["Features", "Pricing", "About", "Contact"], ctaText: "Get Started" }),
      node("block-hero", "hero", "gradient", { badge: "Now in Beta", headline: "Build websites with JSON", subheadline: "The visual editor that agents and humans both understand. Structured config, beautiful output.", primaryCta: "Start Building", secondaryCta: "View Demo" }),
      node("block-features", "features", "grid", { label: "Features", title: "Everything you need", subtitle: "Powerful building blocks for your next website", items: [{ icon: "Blocks", title: "Visual Editor", description: "Drag and drop blocks to build your layout" }, { icon: "Code", title: "JSON Config", description: "Every change is a clean JSON mutation" }, { icon: "Bot", title: "Agent Ready", description: "AI agents can read and write your config" }] }),
      node("block-cta", "cta", "simple", { headline: "Ready to get started?", subheadline: "Create your first site in minutes.", buttonText: "Start Free" }),
      node("block-footer", "footer", "simple", { logo: "OpenPage", copyright: "2026 OpenPage. All rights reserved.", links: ["Privacy", "Terms", "Contact"] }),
    ],
  },
};
