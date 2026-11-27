// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { DesignDocument, KitDesignManifest } from "@designos/core";
import { KitDesignPanel } from "./KitDesignPanel";

afterEach(cleanup);

const kitId = "@acme/marketing-kit";
const manifest: KitDesignManifest = {
  schemaVersion: "1",
  name: "Marketing Design",
  tokens: [
    {
      id: "accent",
      label: "Accent",
      group: "Colors",
      type: "color",
      default: "#123456",
      cssVariable: "--color-accent",
    },
    {
      id: "bodyFont",
      label: "Body font",
      group: "Typography",
      type: "font-family",
      default: "Sans",
      options: [
        { value: "Sans", label: "Sans" },
        { value: "Serif", label: "Serif" },
      ],
      cssVariable: "--font-body",
    },
    {
      id: "radius",
      label: "Radius",
      group: "Shape",
      type: "number",
      default: 8,
      min: 0,
      max: 24,
      step: 2,
      unit: "px",
      cssVariable: "--radius",
    },
    {
      id: "style",
      label: "Card style",
      type: "select",
      default: "soft",
      options: [
        { value: "soft", label: "Soft" },
        { value: "sharp", label: "Sharp" },
      ],
      cssVariable: "--card-style",
    },
  ],
  presets: [
    {
      id: "calm",
      name: "Calm",
      values: {
        accent: "#abcdef",
        bodyFont: "Serif",
        radius: 12,
        style: "soft",
      },
    },
    {
      id: "default",
      name: "Default",
      values: {
        accent: "#123456",
        bodyFont: "Sans",
        radius: 8,
        style: "soft",
      },
    },
  ],
};

function makeValue(): DesignDocument {
  return { schemaVersion: "1", siteId: "site-1", tokens: {} };
}

describe("KitDesignPanel", () => {
  it("renders controls from the manifest and resolves absent values to defaults", () => {
    const onChange = vi.fn();
    render(
      <KitDesignPanel
        manifest={manifest}
        kitId={kitId}
        value={makeValue()}
        onChange={onChange}
      />,
    );

    expect(
      (screen.getByRole("textbox", { name: "Accent" }) as HTMLInputElement)
        .value,
    ).toBe("#123456");
    expect(
      (screen.getByRole("combobox", { name: "Body font" }) as HTMLSelectElement)
        .value,
    ).toBe("Sans");
    expect(
      (screen.getByRole("spinbutton", { name: "Radius" }) as HTMLInputElement)
        .value,
    ).toBe("8");
    expect(
      (screen.getByRole("combobox", { name: "Card style" }) as HTMLSelectElement)
        .value,
    ).toBe("soft");
    expect(screen.getByRole("button", { name: "Apply Calm preset" })).toBeTruthy();
  });

  it("writes token-ID values under the kit group and applies complete presets", () => {
    const onChange = vi.fn();
    render(
      <KitDesignPanel
        manifest={manifest}
        kitId={kitId}
        value={makeValue()}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Apply Calm preset" }));
    expect(onChange).toHaveBeenLastCalledWith({
      schemaVersion: "1",
      siteId: "site-1",
      tokens: {
        [kitId]: {
          accent: "#abcdef",
          bodyFont: "Serif",
          radius: 12,
          style: "soft",
        },
      },
    });

    fireEvent.change(screen.getByRole("combobox", { name: "Body font" }), {
      target: { value: "Sans" },
    });
    expect(onChange).toHaveBeenLastCalledWith({
      schemaVersion: "1",
      siteId: "site-1",
      tokens: {
        [kitId]: {
          accent: "#123456",
          bodyFont: "Sans",
          radius: 8,
          style: "soft",
        },
      },
    });
  });

  it("commits a completed hex-color draft", () => {
    const onChange = vi.fn();
    render(
      <KitDesignPanel
        manifest={manifest}
        kitId={kitId}
        value={makeValue()}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Accent" });
    fireEvent.change(input, { target: { value: "#abcdef" } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.blur(input);

    expect(onChange).toHaveBeenLastCalledWith({
      schemaVersion: "1",
      siteId: "site-1",
      tokens: {
        [kitId]: {
          accent: "#abcdef",
          bodyFont: "Sans",
          radius: 8,
          style: "soft",
        },
      },
    });
  });

  it("does not accept values outside token options, ranges, or step increments", () => {
    const onChange = vi.fn();
    render(
      <KitDesignPanel
        manifest={manifest}
        kitId={kitId}
        value={makeValue()}
        onChange={onChange}
      />,
    );

    const radiusInput = screen.getByRole("spinbutton", { name: "Radius" });
    fireEvent.change(radiusInput, { target: { value: "7" } });
    fireEvent.blur(radiusInput);
    fireEvent.change(screen.getByRole("combobox", { name: "Card style" }), {
      target: { value: "not-an-option" },
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("commits valid numbers on blur", () => {
    const onChange = vi.fn();
    render(
      <KitDesignPanel
        manifest={manifest}
        kitId={kitId}
        value={makeValue()}
        onChange={onChange}
      />,
    );
    const radiusInput = screen.getByRole("spinbutton", { name: "Radius" });
    fireEvent.change(radiusInput, { target: { value: "16" } });
    fireEvent.blur(radiusInput);

    expect(onChange).toHaveBeenLastCalledWith({
      schemaVersion: "1",
      siteId: "site-1",
      tokens: {
        [kitId]: {
          accent: "#123456",
          bodyFont: "Sans",
          radius: 16,
          style: "soft",
        },
      },
    });
  });
});
