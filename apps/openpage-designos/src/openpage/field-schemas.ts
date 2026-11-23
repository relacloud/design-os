import type { ArrayFieldDefinition, FieldDefinition } from "@designos/core";

type ObjectValue = Record<string, unknown>;

const text = (name: string, label: string, defaultValue = "", required = false): FieldDefinition => ({
  name, label, type: "text", defaultValue, required,
});
const textarea = (name: string, label: string, defaultValue = "", required = false): FieldDefinition => ({
  name, label, type: "textarea", defaultValue, required,
});
const image = (name: string, label: string, defaultValue = ""): FieldDefinition => ({
  name, label, type: "image", defaultValue,
});
const number = (name: string, label: string, defaultValue = 0, min?: number, max?: number): FieldDefinition => ({
  name, label, type: "number", defaultValue, min, max,
});
const boolean = (name: string, label: string, defaultValue = false): FieldDefinition => ({
  name, label, type: "boolean", defaultValue,
});

function textArray(name: string, label: string, defaultValue: string[] = []): ArrayFieldDefinition {
  return {
    name, label, type: "array", item: text("value", label.replace(/s$/, "")),
    defaultValue, defaultItem: "",
  };
}

function objectArray(
  name: string,
  label: string,
  fields: FieldDefinition[],
  defaultValue: ObjectValue[],
  defaultItem: ObjectValue,
): ArrayFieldDefinition {
  return {
    name,
    label,
    type: "array",
    item: { name: "item", label: label.replace(/s$/, ""), type: "object", fields },
    defaultValue,
    defaultItem,
  };
}

const featureItems = [
  { icon: "Zap", title: "Fast", description: "Lightning fast performance" },
  { icon: "Shield", title: "Secure", description: "Enterprise-grade security" },
  { icon: "Globe", title: "Global", description: "Available worldwide" },
];
const pricingTiers = [
  { name: "Starter", price: "$0", period: "/month", description: "For personal projects", features: ["1 website", "5 blocks", "Basic export"], cta: "Get Started", featured: false },
  { name: "Pro", price: "$19", period: "/month", description: "For professionals", features: ["Unlimited websites", "All blocks", "Custom domains"], cta: "Upgrade to Pro", featured: true },
  { name: "Team", price: "$49", period: "/month", description: "For teams and agencies", features: ["Team collaboration", "Custom components"], cta: "Contact Sales", featured: false },
];
const faqItems = [
  { question: "What is this product?", answer: "Describe the product and the main value it provides." },
  { question: "How does it work?", answer: "Explain the key steps a customer takes." },
];
const teamMembers = [
  { name: "Alex Rivera", role: "CEO & Founder", avatar: "" },
  { name: "Jordan Lee", role: "CTO", avatar: "" },
];
const statItems = [
  { value: "10K+", label: "Sites built" },
  { value: "99.9%", label: "Uptime" },
  { value: "50ms", label: "Avg. response" },
  { value: "4.9/5", label: "User rating" },
];
const testimonialItems = [
  { name: "Sarah Chen", role: "CEO at TechCorp", quote: "A useful product that made our work easier.", rating: 5, avatar: "" },
  { name: "Marcus Johnson", role: "Lead Developer", quote: "A thoughtful tool for our team.", rating: 5, avatar: "" },
];
const galleryImages = Array.from({ length: 6 }, (_, index) => ({ src: "", alt: `Image ${index + 1}`, caption: "" }));
const imageGrid = Array.from({ length: 4 }, (_, index) => ({ src: "", alt: `Image ${index + 1}` }));
const footerColumns = [
  { title: "Product", links: ["Features", "Pricing"] },
  { title: "Company", links: ["About", "Blog"] },
];

export const openPageFieldSchemas: Record<string, FieldDefinition[]> = {
  navbar: [textArray("links", "Navigation links", ["Features", "Pricing", "About"])],
  features: [objectArray("items", "Feature items", [
    text("icon", "Icon name", "Zap"),
    text("title", "Title", "New feature", true),
    textarea("description", "Description", "Describe this feature", true),
    image("image", "Optional image"),
  ], featureItems, { icon: "Zap", title: "New feature", description: "Describe this feature", image: "" })],
  pricing: [objectArray("tiers", "Pricing tiers", [
    text("name", "Plan name", "New plan", true),
    text("price", "Price", "$0", true),
    text("period", "Billing period", "/month"),
    textarea("description", "Description"),
    textArray("features", "Included features"),
    text("cta", "Button label", "Choose plan", true),
    boolean("featured", "Featured plan"),
  ], pricingTiers, { name: "New plan", price: "$0", period: "/month", description: "", features: [], cta: "Choose plan", featured: false })],
  faq: [objectArray("items", "FAQ items", [
    text("question", "Question", "New question", true),
    textarea("answer", "Answer", "Add an answer", true),
  ], faqItems, { question: "New question", answer: "Add an answer" })],
  team: [objectArray("members", "Team members", [
    text("name", "Name", "New teammate", true),
    text("role", "Role", "Role", true),
    image("avatar", "Avatar URL"),
  ], teamMembers, { name: "New teammate", role: "Role", avatar: "" })],
  stats: [objectArray("items", "Statistics", [
    text("value", "Value", "0", true),
    text("label", "Label", "New statistic", true),
  ], statItems, { value: "0", label: "New statistic" })],
  testimonials: [objectArray("items", "Testimonials", [
    text("name", "Name", "Customer name", true),
    text("role", "Role", "Customer role"),
    textarea("quote", "Quote", "Add a customer quote", true),
    number("rating", "Rating", 5, 0, 5),
    image("avatar", "Avatar URL"),
  ], testimonialItems, { name: "Customer name", role: "Customer role", quote: "Add a customer quote", rating: 5, avatar: "" })],
  footer: [
    textArray("links", "Footer links", ["Privacy", "Terms"]),
    objectArray("columns", "Footer columns", [
      text("title", "Column title", "New column", true),
      textArray("links", "Column links"),
    ], footerColumns, { title: "New column", links: [] }),
  ],
  logocloud: [textArray("logos", "Logos", ["Vercel", "Stripe", "GitHub", "Figma", "Notion", "Linear"])],
  gallery: [objectArray("images", "Gallery images", [
    image("src", "Image URL"),
    text("alt", "Alt text", "Image description"),
    text("caption", "Caption"),
  ], galleryImages, { src: "", alt: "Image description", caption: "" })],
  image: [objectArray("images", "Grid images", [
    image("src", "Image URL"),
    text("alt", "Alt text", "Image description"),
  ], imageGrid, { src: "", alt: "Image description" })],
};
