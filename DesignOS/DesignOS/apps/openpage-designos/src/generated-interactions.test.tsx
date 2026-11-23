/** @vitest-environment jsdom */
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openPageComponents } from "./openpage/components";

afterEach(cleanup);

describe("source-generated OpenPage interactions", () => {
  it("renders nested children inside the Container layout block", () => {
    const Container = openPageComponents.container;
    render(<Container maxWidth="wide" padding={32}><button type="button">Nested action</button></Container>);
    expect(screen.getByRole("button", { name: "Nested action" })).toBeInTheDocument();
  });

  it("shows contact success feedback after a valid submit", () => {
    const Contact = openPageComponents.contact;
    render(<Contact title="Contact us" />);

    fireEvent.submit(screen.getByRole("button", { name: "Send Message" }).closest("form")!);

    expect(screen.getByRole("status")).toHaveTextContent("Message sent");
  });

  it("keeps Contact fields required and label-associated", () => {
    const Contact = openPageComponents.contact;
    render(<Contact />);
    expect(screen.getByLabelText("Name")).toBeRequired();
    expect(screen.getByLabelText("Email")).toBeRequired();
    expect(screen.getByLabelText("Message")).toBeRequired();
  });

  it("shows newsletter success feedback and preserves social proof", () => {
    const Newsletter = openPageComponents.newsletter;
    render(<Newsletter buttonText="Join" socialProof="Trusted by 10,000 readers" />);

    expect(screen.getByText("Trusted by 10,000 readers")).toBeInTheDocument();
    fireEvent.submit(screen.getByRole("button", { name: "Join" }).closest("form")!);

    expect(screen.getByRole("status")).toHaveTextContent("subscribed");
  });

  it("keeps FAQ as a single-open accordion", () => {
    const Faq = openPageComponents.faq;
    render(<Faq items={[{ question: "First", answer: "Answer one" }, { question: "Second", answer: "Answer two" }]} />);

    const buttons = screen.getAllByRole("button");
    expect(buttons[0]).toHaveAttribute("aria-expanded", "true");
    expect(buttons[1]).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(buttons[1]);
    expect(buttons[0]).toHaveAttribute("aria-expanded", "false");
    expect(buttons[1]).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Answer two")).toBeVisible();
  });

  it("supports testimonial carousel navigation and selection", () => {
    const Testimonials = openPageComponents.testimonials;
    render(<Testimonials variant="carousel" items={[{ name: "A", role: "One", quote: "Quote A", rating: 5 }, { name: "B", role: "Two", quote: "Quote B", rating: 4 }]} />);

    expect(screen.getByText('"Quote A"')).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next testimonial" }));
    expect(screen.getByText('"Quote B"')).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show testimonial 1" }));
    expect(screen.getByText('"Quote A"')).toBeInTheDocument();
  });

  it("renders all declared Hero variants with the manifest contract", () => {
    const Hero = openPageComponents.hero;
    const { rerender } = render(<Hero variant="centered" badge="New" headline="Launch" subheadline="Build faster" primaryCta="Start" secondaryCta="Learn" />);
    expect(screen.getByRole("heading", { level: 1, name: "Launch" })).toBeInTheDocument();
    expect(screen.getByText("New")).toBeInTheDocument();
    rerender(<Hero variant="split" headline="Split" subheadline="Details" primaryCta="Start" />);
    expect(screen.getByText("Preview")).toBeInTheDocument();
    rerender(<Hero variant="minimal" headline="Minimal" subheadline="Short" primaryCta="Start" secondaryCta="Hidden" />);
    expect(screen.queryByRole("button", { name: "Hidden" })).not.toBeInTheDocument();
  });

  it("renders Image variants with authored media and placeholders", () => {
    const Image = openPageComponents.image;
    const { rerender } = render(<Image variant="hero-image" src="/hero.png" alt="Hero image" title="Visual" subtitle="Story" />);
    expect(screen.getByRole("img", { name: "Hero image" })).toHaveAttribute("src", "/hero.png");
    rerender(<Image variant="side-by-side" imageSide="right" src="/side.png" alt="Side image" title="Side" />);
    expect(screen.getByRole("img", { name: "Side image" })).toBeInTheDocument();
    rerender(<Image variant="grid" images={[{ src: "/one.png", alt: "One" }, { src: "", alt: "Two" }, { src: "/three.png", alt: "Three" }, { src: "/four.png", alt: "Four" }, { src: "/five.png", alt: "Five" }]} />);
    expect(screen.getAllByRole("img")).toHaveLength(3);
    expect(screen.queryByRole("img", { name: "Five" })).not.toBeInTheDocument();
  });

  it("renders Pricing fields and a semantic comparison table", () => {
    const Pricing = openPageComponents.pricing;
    const tiers = [{ name: "Starter", price: "$0", period: "/mo", description: "Basic", features: ["One site"], cta: "Choose", featured: false }, { name: "Pro", price: "$19", period: "/mo", description: "Advanced", features: ["One site", "Domains"], cta: "Upgrade", featured: true }];
    const { rerender } = render(<Pricing variant="simple" title="Plans" tiers={tiers} />);
    expect(screen.getByText("$19")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Upgrade" })).toBeInTheDocument();
    expect(screen.getByText("Recommended")).toBeInTheDocument();
    rerender(<Pricing variant="comparison" title="Compare" tiers={tiers} />);
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Domains")).toBeInTheDocument();
  });
});
