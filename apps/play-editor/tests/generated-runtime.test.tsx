/** @vitest-environment jsdom */
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import Button from "../dist/designos/react/src/components/Button";
import Image from "../dist/designos/react/src/components/Image";
import Section from "../dist/designos/react/src/components/Section";

afterEach(cleanup);

describe("generated Play React runtime", () => {
  it("applies Button defaults and safe non-submit semantics", () => {
    render(<Button />);
    const button = screen.getByRole("button", { name: "Click Me" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).not.toHaveAttribute("type", "submit");
  });

  it("renders the generated Image empty state and source state", () => {
    const { rerender } = render(<Image alt="Product image" />);
    expect(screen.getByRole("img", { name: "Product image" })).toHaveClass("image-placeholder");
    rerender(<Image src="/product.png" alt="Product image" />);
    expect(screen.getByRole("img", { name: "Product image" })).toHaveAttribute("src", "/product.png");
    expect(screen.getByRole("img", { name: "Product image" })).not.toHaveClass("image-placeholder");
  });

  it("preserves Section background and child-slot rendering", () => {
    render(<Section background="#123456"><span>Child content</span></Section>);
    expect(screen.getByText("Child content")).toBeInTheDocument();
    expect(document.querySelector("section")).toHaveStyle({ background: "rgb(18, 52, 86)" });
  });
});
