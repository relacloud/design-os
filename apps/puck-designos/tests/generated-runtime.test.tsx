/** @vitest-environment jsdom */
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import Heading from "../dist/designos/react/src/components/Heading";
import Button from "../dist/designos/react/src/components/Button";
import Hero from "../dist/designos/react/src/components/Hero";
import Space from "../dist/designos/react/src/components/Space";
import Stats from "../dist/designos/react/src/components/Stats";

afterEach(cleanup);

describe("generated Puck React runtime", () => {
  it("renders the selected heading level without a dynamic tag crash", () => {
    const { rerender } = render(<Heading level="6" text="Heading six" />);
    expect(screen.getByRole("heading", { level: 6 })).toHaveTextContent("Heading six");
    rerender(<Heading level="1" text="Heading one" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Heading one");
    expect(screen.queryByRole("heading", { level: 6 })).not.toBeInTheDocument();
  });

  it("maps Space direction to the correct dimension and class", () => {
    const { rerender } = render(<Space directions="horizontal" size="32px" />);
    const space = document.querySelector(".puck-space");
    expect(space).toHaveClass("puck-space-horizontal");
    expect(space).toHaveStyle({ width: "32px" });
    rerender(<Space directions="vertical" size="48px" />);
    expect(document.querySelector(".puck-space")).toHaveStyle({ height: "48px" });
  });

  it("renders Stats array items through generated runtime mapping", () => {
    render(<Stats items={[{ title: "Users", description: "1,200" }, { title: "Uptime", description: "99.9%" }]} />);
    expect(screen.getByText("Users")).toBeInTheDocument();
    expect(screen.getByText("1,200")).toBeInTheDocument();
    expect(screen.getByText("Uptime")).toBeInTheDocument();
    expect(screen.getByText("99.9%")).toBeInTheDocument();
  });

  it("preserves authored hrefs and the manifest fallback for button objects", () => {
    const { rerender } = render(<Button label="Docs" href="/docs" variant="secondary" />);
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
    expect(screen.getByRole("link", { name: "Docs" })).toHaveClass("puck-button-secondary");
    rerender(<Hero buttons={[{ label: "Learn", href: "https://example.com/learn", variant: "primary" }]} />);
    expect(screen.getByRole("link", { name: "Learn" })).toHaveAttribute("href", "https://example.com/learn");
    rerender(<Button label="Default" />);
    expect(screen.getByRole("link", { name: "Default" })).toHaveAttribute("href", "#");
  });

  it("keeps Stats DOM identity attached to semantic items when reordered", () => {
    const { rerender } = render(<Stats items={[{ title: "Users", description: "1,200" }, { title: "Uptime", description: "99.9%" }]} />);
    const usersStat = screen.getByText("Users").closest(".puck-stat");
    rerender(<Stats items={[{ title: "Uptime", description: "99.9%" }, { title: "Users", description: "1,200" }]} />);
    expect(screen.getByText("Users").closest(".puck-stat")).toBe(usersStat);
  });
});
