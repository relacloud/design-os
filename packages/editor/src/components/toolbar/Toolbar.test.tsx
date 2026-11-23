// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useEditorStore } from "../../store/editor-store";
import { Toolbar } from "./Toolbar";
import type { PagePublisher } from "../../types/page-publisher";

afterEach(() => {
  cleanup();
  useEditorStore.getState().reset();
  vi.restoreAllMocks();
});

describe("Toolbar publish control", () => {
  it("hides publishing when no publisher is configured", () => {
    render(<Toolbar />);
    expect(screen.queryByRole("button", { name: "Publish Page" })).toBeNull();
  });

  it("shows publishing only when the host supplies both a publisher and page id", () => {
    const publisher: PagePublisher = { publish: vi.fn(async () => ({ revision: "rev-1" })) };
    const { rerender } = render(<Toolbar publisher={publisher} />);
    expect(screen.queryByRole("button", { name: "Publish Page" })).toBeNull();

    rerender(<Toolbar publisher={publisher} pageId="page-123" />);
    expect(screen.getByRole("button", { name: "Publish Page" })).not.toBeNull();
  });

  it("toggles page preview without changing the page", () => {
    render(<Toolbar />);

    expect(screen.getByRole("button", { name: "Preview page" })).toBeTruthy();
    expect(useEditorStore.getState().previewMode).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Preview page" }));

    expect(useEditorStore.getState().previewMode).toBe(true);
    expect(screen.getByRole("button", { name: "Exit preview" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Exit preview" }));
    expect(useEditorStore.getState().previewMode).toBe(false);
  });

  it("toggles editor appearance independently from the page preview", () => {
    const onToggleAppearance = vi.fn();
    const { rerender } = render(<Toolbar appearance="dark" onToggleAppearance={onToggleAppearance} />);

    const lightButton = screen.getByRole("button", { name: "Switch to light mode" });
    expect(lightButton.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(lightButton);
    expect(onToggleAppearance).toHaveBeenCalledOnce();
    expect(useEditorStore.getState().previewMode).toBe(false);

    rerender(<Toolbar appearance="light" onToggleAppearance={onToggleAppearance} />);
    expect(screen.getByRole("button", { name: "Switch to dark mode" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("toggles the site Design panel without using page Publish", () => {
    render(<Toolbar hasDesign />);

    const designButton = screen.getByRole("button", { name: "Design" });
    expect(screen.queryByRole("button", { name: "Publish Page" })).toBeNull();
    fireEvent.click(designButton);
    expect(useEditorStore.getState().designOpen).toBe(true);
    expect(designButton.getAttribute("aria-pressed")).toBe("true");
  });

  it("switches from Assistant to History when a different overlay action is selected", () => {
    useEditorStore.getState().toggleAssistant();
    expect(useEditorStore.getState().assistantOpen).toBe(true);
    render(<Toolbar />);

    fireEvent.click(screen.getByRole("button", { name: "Version history" }));

    expect(useEditorStore.getState().historyOpen).toBe(true);
    expect(useEditorStore.getState().assistantOpen).toBe(false);
    expect(useEditorStore.getState().designOpen).toBe(false);
    expect(useEditorStore.getState().jsonDrawerOpen).toBe(false);
  });
});
