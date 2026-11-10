import type { PageDocument, PageNode } from "@designos/core";

const block = (id: string, type: string, props: Record<string, unknown>): PageNode => ({
  id,
  type,
  props,
  children: [],
});

/** Same framework-neutral five-block starter page seeded by openpage-designos. */
export const openPageExample: PageDocument = {
  version: "1.1.0",
  meta: { title: "OpenPage Starter" },
  root: {
    id: "root",
    type: "Page",
    props: {},
    children: [
      block("block-navbar", "navbar", {
        logo: "OpenPage",
        links: ["Features", "Pricing", "About", "Contact"],
        ctaText: "Get Started",
      }),
      block("block-hero", "hero", {
        badge: "Now in Beta",
        headline: "Build websites with JSON",
        subheadline: "The visual editor that agents and humans both understand. Structured config, beautiful output.",
        primaryCta: "Start Building",
        secondaryCta: "View Demo",
      }),
      block("block-features", "features", {
        label: "Features",
        title: "Everything you need",
        subtitle: "Powerful building blocks for your next website",
        items: [
          { icon: "Blocks", title: "Visual Editor", description: "Drag and drop blocks to build your layout" },
          { icon: "Code", title: "JSON Config", description: "Every change is a clean JSON mutation" },
          { icon: "Bot", title: "Agent Ready", description: "AI agents can read and write your config" },
        ],
      }),
      block("block-cta", "cta", {
        headline: "Ready to get started?",
        subheadline: "Create your first site in minutes.",
        buttonText: "Start Free",
      }),
      block("block-footer", "footer", {
        logo: "OpenPage",
        copyright: "2026 OpenPage. All rights reserved.",
        links: ["Privacy", "Terms", "Contact"],
      }),
    ],
  },
};
