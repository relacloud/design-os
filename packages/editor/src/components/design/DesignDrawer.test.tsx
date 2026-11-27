// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { DesignDocument, KitDesignManifest } from "@designos/core";
import type { DesignPanelProps, EditorDesignOptions } from "../../types/editor-design";
import { DesignDrawer } from "./DesignDrawer";

afterEach(cleanup);

function Panel({ value, onChange }: DesignPanelProps) {
  return <input aria-label="Accent" value={value.tokens.colors?.accent ?? ""} onChange={(event) => onChange({ ...value, tokens: { ...value.tokens, colors: { ...value.tokens.colors, accent: event.target.value } } })} />;
}

function makeDesign(publish: EditorDesignOptions["publisher"]["publish"]): EditorDesignOptions {
  return {
    initialValue: makeValue(),
    siteId: "site-1",
    Panel,
    publisher: { publish },
  };
}

function makeValue(accent = "#111111"): DesignDocument {
  return { schemaVersion: "1", siteId: "site-1", tokens: { colors: { accent } } };
}

const kitDesignManifest: KitDesignManifest = {
  schemaVersion: "1",
  name: "Marketing Design",
  tokens: [
    {
      id: "accent",
      label: "Accent",
      type: "color",
      default: "#111111",
      cssVariable: "--accent",
    },
  ],
  presets: [{ id: "bright", name: "Bright", values: { accent: "#abcdef" } }],
};

function makeKitValue(accent: string): DesignDocument {
  return { schemaVersion: "1", siteId: "site-1", tokens: { "kit-1": { accent } } };
}

function makeKitDesign(publish: EditorDesignOptions["publisher"]["publish"]): EditorDesignOptions {
  return {
    initialValue: makeKitValue("#111111"),
    siteId: "site-1",
    manifest: kitDesignManifest,
    kitId: "kit-1",
    publisher: { publish },
  };
}

describe("DesignDrawer", () => {
  it("keeps editing independent and publishes only after Publish Design is clicked", async () => {
    const publish = vi.fn(async () => ({ revision: "design-rev-2" }));
    const onChange = vi.fn();
    const design = makeDesign(publish);
    const { rerender } = render(<DesignDrawer design={design} value={makeValue()} onChange={onChange} open onClose={() => {}} />);

    fireEvent.change(screen.getByRole("textbox", { name: "Accent" }), { target: { value: "#abcdef" } });
    expect(onChange).toHaveBeenCalledWith(makeValue("#abcdef"));
    expect(publish).not.toHaveBeenCalled();
    rerender(<DesignDrawer design={design} value={makeValue("#abcdef")} onChange={onChange} open onClose={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: "Publish Design" }));
    expect((await screen.findByRole("status")).textContent).toContain("Design published.");
    expect(publish).toHaveBeenCalledWith({ design: makeValue("#abcdef"), siteId: "site-1", expectedRevision: undefined });
    expect(publish).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(publish.mock.calls)).not.toContain('"pages"');
  });

  it("retains the edited value after a publish failure so the host can retry", async () => {
    const publish = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ revision: "design-rev-2" });
    const onChange = vi.fn();
    const { rerender } = render(<DesignDrawer design={makeDesign(publish)} value={makeValue()} onChange={onChange} open onClose={() => {}} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Accent" }), { target: { value: "#abcdef" } });
    rerender(<DesignDrawer design={makeDesign(publish)} value={makeValue("#abcdef")} onChange={onChange} open onClose={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: "Publish Design" }));
    expect((await screen.findByRole("status")).textContent).toContain("Publish failed: offline");
    expect((screen.getByRole("textbox", { name: "Accent" }) as HTMLInputElement).value).toBe("#abcdef");

    fireEvent.click(screen.getByRole("button", { name: "Publish Design" }));
    expect((await screen.findByRole("status")).textContent).toContain("Design published.");
  });

  it("uses manifest-driven controls and publishes values keyed by kit token ID", async () => {
    const publish = vi.fn(async () => ({ revision: "design-rev-2" }));
    const onChange = vi.fn();
    const design = makeKitDesign(publish);
    const { rerender } = render(
      <DesignDrawer
        design={design}
        value={makeKitValue("#111111")}
        onChange={onChange}
        open
        onClose={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Apply Bright preset" }));
    expect(onChange).toHaveBeenCalledWith(makeKitValue("#abcdef"));
    rerender(
      <DesignDrawer
        design={design}
        value={makeKitValue("#abcdef")}
        onChange={onChange}
        open
        onClose={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Publish Design" }));

    expect((await screen.findByRole("status")).textContent).toContain("Design published.");
    expect(publish).toHaveBeenCalledWith({
      design: makeKitValue("#abcdef"),
      siteId: "site-1",
      expectedRevision: undefined,
    });
  });
});
