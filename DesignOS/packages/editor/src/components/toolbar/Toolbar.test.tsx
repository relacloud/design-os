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
    expect(screen.queryByRole("button", { name: "Publish" })).toBeNull();
  });

  it("shows publishing only when the host supplies both a publisher and page id", () => {
    const publisher: PagePublisher = { publish: vi.fn(async () => ({ revision: "rev-1" })) };
    const { rerender } = render(<Toolbar publisher={publisher} />);
    expect(screen.queryByRole("button", { name: "Publish" })).toBeNull();

    rerender(<Toolbar publisher={publisher} pageId="page-123" />);
    expect(screen.getByRole("button", { name: "Publish" })).not.toBeNull();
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
});
