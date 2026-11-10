import { defineComponent, h, type PropType } from "vue";
import type { VueComponentMap } from "@designos/renderer-vue";

type Feature = { icon: string; title: string; description: string };

const Page = defineComponent({
  name: "OpenPage",
  setup(_, { slots }) {
    return () => h("main", { class: "page-shell" }, slots.default?.());
  },
});

const Navbar = defineComponent({
  name: "OpenPageNavbar",
  props: {
    logo: { type: String, default: "OpenPage" },
    links: { type: Array as PropType<string[]>, default: () => [] },
    ctaText: { type: String, default: "Get Started" },
  },
  setup(props) {
    return () => h("header", { class: "site-nav wrap" }, [
      h("a", { class: "brand", href: "#top", "aria-label": `${props.logo} home` }, [
        h("span", { class: "brand-mark" }, "O"), props.logo,
      ]),
      h("nav", { "aria-label": "Main navigation", class: "nav-links" }, props.links.map((link) =>
        h("a", { key: link, href: `#${link.toLowerCase()}` }, link),
      )),
      h("a", { class: "nav-cta", href: "#cta" }, [props.ctaText, h("span", { "aria-hidden": "true" }, "↗")]),
    ]);
  },
});

const Hero = defineComponent({
  name: "OpenPageHero",
  props: {
    badge: String,
    headline: String,
    subheadline: String,
    primaryCta: String,
    secondaryCta: String,
  },
  setup(props) {
    return () => h("section", { class: "hero wrap", id: "top" }, [
      h("div", { class: "hero-glow", "aria-hidden": "true" }),
      props.badge ? h("p", { class: "badge" }, [h("span"), props.badge]) : null,
      h("h1", props.headline),
      h("p", { class: "hero-copy" }, props.subheadline),
      h("div", { class: "hero-actions" }, [
        h("a", { class: "button button-primary", href: "#features" }, [props.primaryCta, h("span", { "aria-hidden": "true" }, "→")]),
        h("a", { class: "button button-secondary", href: "#features" }, props.secondaryCta),
      ]),
      h("div", { class: "hero-caption" }, [h("span", { class: "caption-line" }), "One page model. Multiple runtimes."]),
    ]);
  },
});

const Features = defineComponent({
  name: "OpenPageFeatures",
  props: {
    label: String,
    title: String,
    subtitle: String,
    items: { type: Array as PropType<Feature[]>, default: () => [] },
  },
  setup(props) {
    return () => h("section", { class: "features wrap", id: "features" }, [
      h("div", { class: "section-heading" }, [
        h("p", { class: "eyebrow" }, props.label),
        h("h2", props.title),
        h("p", props.subtitle),
      ]),
      h("div", { class: "feature-grid" }, props.items.map((item, index) =>
        h("article", { class: "feature-card", key: item.title }, [
          h("div", { class: "feature-top" }, [
            h("span", { class: "feature-index" }, `0${index + 1}`),
            h("span", { class: "feature-icon" }, item.icon),
          ]),
          h("h3", item.title),
          h("p", item.description),
        ]),
      )),
    ]);
  },
});

const CallToAction = defineComponent({
  name: "OpenPageCallToAction",
  props: { headline: String, subheadline: String, buttonText: String },
  setup(props) {
    return () => h("section", { class: "cta wrap", id: "cta" }, [
      h("div", [
        h("p", { class: "eyebrow" }, "Your next page starts here"),
        h("h2", props.headline),
        h("p", props.subheadline),
      ]),
      h("a", { class: "button button-primary", href: "#top" }, [props.buttonText, h("span", { "aria-hidden": "true" }, "→")]),
    ]);
  },
});

const Footer = defineComponent({
  name: "OpenPageFooter",
  props: {
    logo: { type: String, default: "OpenPage" },
    copyright: String,
    links: { type: Array as PropType<string[]>, default: () => [] },
  },
  setup(props) {
    return () => h("footer", { class: "site-footer wrap" }, [
      h("a", { class: "brand", href: "#top" }, [h("span", { class: "brand-mark" }, "O"), props.logo]),
      h("p", props.copyright),
      h("nav", { "aria-label": "Footer navigation" }, props.links.map((link) => h("a", { key: link, href: "#top" }, link))),
    ]);
  },
});

export const vueComponents: VueComponentMap = {
  Page,
  navbar: Navbar,
  hero: Hero,
  features: Features,
  cta: CallToAction,
  footer: Footer,
};
