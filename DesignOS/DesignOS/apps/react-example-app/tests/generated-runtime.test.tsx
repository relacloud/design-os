/** @vitest-environment jsdom */
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import sharedComponents from "../../shared-designos/dist/designos/react/components";

const { hero: Hero, features: Features, cta: CallToAction, navbar: Navbar, footer: Footer } = sharedComponents;

afterEach(cleanup);

describe("generated shared React runtime", () => {
  it("renders Hero defaults and preserves supplied props and variant", () => {
    const { rerender } = render(<Hero />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Build websites with JSON");
    rerender(<Hero headline="Launch faster" variant="centered" primaryCta="Try it" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Launch faster");
    expect(document.querySelector(".hero-centered")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Try it/ })).toBeInTheDocument();
  });

  it("renders feature collection items and CTA variant output", () => {
    render(
      <>
        <Features variant="list" title="Highlights" items={[{ icon: "A", title: "Fast", description: "Quick setup" }]} />
        <CallToAction variant="split" headline="Ready" buttonText="Start" />
      </>,
    );
    expect(document.querySelector(".features-list")).toBeInTheDocument();
    expect(screen.getByText("Quick setup")).toBeInTheDocument();
    expect(screen.getByText("Ready")).toBeInTheDocument();
    expect(document.querySelector(".cta-split")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Start/ })).toBeInTheDocument();
  });

  it("preserves label-derived destinations for navigation and footer links", () => {
    render(
      <>
        <Navbar links={["Features", "Pricing Plans"]} />
        <Footer links={["Privacy Policy", "Contact"]} />
      </>,
    );
    expect(screen.getByRole("link", { name: "Features" })).toHaveAttribute("href", "#features");
    expect(screen.getByRole("link", { name: "Pricing Plans" })).toHaveAttribute("href", "#pricing-plans");
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "#privacy-policy");
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "#contact");
  });

  it("keeps feature DOM identity attached to semantic items when reordered", () => {
    const { rerender } = render(<Features items={[{ title: "Fast", description: "Quick" }, { title: "Safe", description: "Secure" }]} />);
    const fastCard = screen.getByText("Fast").closest("article");
    rerender(<Features items={[{ title: "Safe", description: "Secure" }, { title: "Fast", description: "Quick" }]} />);
    expect(screen.getByText("Fast").closest("article")).toBe(fastCard);
  });
});
