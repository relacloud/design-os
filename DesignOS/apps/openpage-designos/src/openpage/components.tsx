import { createElement, type ComponentType, type ReactNode } from "react";
import type { BlockConfig, BlockType } from "./blocks/types";
import { BlockWrapper } from "./BlockWrapper";
import generatedComponents from "../../dist/designos/react/components";
import { BannerBlock } from "./blocks/banner/BannerBlock";
import { ContactBlock } from "./blocks/contact/ContactBlock";
import { ContentBlock } from "./blocks/content/ContentBlock";
import { CtaBlock } from "./blocks/cta/CtaBlock";
import { DividerBlock } from "./blocks/divider/DividerBlock";
import { FaqBlock } from "./blocks/faq/FaqBlock";
import { FeaturesBlock } from "./blocks/features/FeaturesBlock";
import { FooterBlock } from "./blocks/footer/FooterBlock";
import { GalleryBlock } from "./blocks/gallery/GalleryBlock";
import { HeroBlock } from "./blocks/hero/HeroBlock";
import { ImageBlock } from "./blocks/image/ImageBlock";
import { LogoCloudBlock } from "./blocks/logocloud/LogoCloudBlock";
import { NavbarBlock } from "./blocks/navbar/NavbarBlock";
import { NewsletterBlock } from "./blocks/newsletter/NewsletterBlock";
import { PricingBlock } from "./blocks/pricing/PricingBlock";
import { StatsBlock } from "./blocks/stats/StatsBlock";
import { TeamBlock } from "./blocks/team/TeamBlock";
import { TestimonialsBlock } from "./blocks/testimonials/TestimonialsBlock";
import { VideoBlock } from "./blocks/video/VideoBlock";

type BlockRenderer = ComponentType<{ block: BlockConfig }>;

function adapt(type: BlockType, renderer: BlockRenderer, fallbackVariant: string) {
  return function DesignOSOpenPageBlock(props: Record<string, unknown> & { children?: ReactNode }) {
    const { variant, children: _children, ...blockProps } = props;
    return createElement(
      BlockWrapper,
      null,
      createElement(renderer, {
        block: {
          id: "designos-node",
          type,
          variant: typeof variant === "string" ? variant : fallbackVariant,
          props: blockProps,
        },
      }),
    );
  };
}

export const Page = generatedComponents.Page as ComponentType<{ children?: ReactNode }>;

export const openPageComponents: Record<string, ComponentType<any>> = {
  Page,
  navbar: adapt("navbar", NavbarBlock, "default"),
  hero: adapt("hero", HeroBlock, "centered"),
  features: adapt("features", FeaturesBlock, "grid"),
  pricing: adapt("pricing", PricingBlock, "simple"),
  cta: adapt("cta", CtaBlock, "simple"),
  footer: adapt("footer", FooterBlock, "simple"),
  testimonials: adapt("testimonials", TestimonialsBlock, "cards"),
  stats: adapt("stats", StatsBlock, "grid"),
  faq: adapt("faq", FaqBlock, "accordion"),
  team: adapt("team", TeamBlock, "grid"),
  contact: adapt("contact", ContactBlock, "form"),
  newsletter: adapt("newsletter", NewsletterBlock, "simple"),
  logocloud: adapt("logocloud", LogoCloudBlock, "default"),
  divider: adapt("divider", DividerBlock, "line"),
  banner: adapt("banner", BannerBlock, "ribbon"),
  content: adapt("content", ContentBlock, "prose"),
  image: adapt("image", ImageBlock, "hero-image"),
  video: adapt("video", VideoBlock, "youtube"),
  gallery: adapt("gallery", GalleryBlock, "grid"),
};
