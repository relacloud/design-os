// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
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
});
