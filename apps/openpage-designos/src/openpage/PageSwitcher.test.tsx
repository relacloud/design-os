// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createBlankProject, createProjectPage } from "./project-store";
import { PageSwitcher } from "./PageSwitcher";

function pagesFixture() {
  const project = createBlankProject("Example site");
  return createProjectPage([project], project.id, "About")[0]!.pages;
}

afterEach(cleanup);

function renderSwitcher(pages = pagesFixture(), activePageId = pages[0]!.id) {
  const callbacks = {
    onSelect: vi.fn(),
    onCreate: vi.fn(),
    onRename: vi.fn(),
    onDuplicate: vi.fn(),
    onDelete: vi.fn(),
  };
  render(<PageSwitcher projectName="Example site" pages={pages} activePageId={activePageId} {...callbacks} />);
  return callbacks;
}

describe("PageSwitcher", () => {
  it("opens an app-owned page menu and selects a page by its stable ID", () => {
    const pages = pagesFixture();
    const callbacks = renderSwitcher(pages, pages[0]!.id);

    fireEvent.click(screen.getByRole("button", { name: "Pages, current page Home" }));
    expect(screen.getByRole("dialog", { name: "Pages in Example site" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Delete page Home" }).hasAttribute("disabled")).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Select page About" }));
    expect(callbacks.onSelect).toHaveBeenCalledWith(pages[1]!.id);
    expect(screen.queryByRole("dialog", { name: "Pages in Example site" })).toBeNull();
  });

  it("offers page creation and per-page rename, duplicate, and delete actions", () => {
    const pages = pagesFixture();
    const callbacks = renderSwitcher(pages, pages[0]!.id);

    fireEvent.click(screen.getByRole("button", { name: "Pages, current page Home" }));
    fireEvent.click(screen.getByRole("button", { name: "Create a new page" }));
    expect(callbacks.onCreate).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Pages, current page Home" }));
    fireEvent.click(screen.getByRole("button", { name: "Rename page About" }));
    expect(callbacks.onRename).toHaveBeenCalledWith(pages[1]);

    fireEvent.click(screen.getByRole("button", { name: "Pages, current page Home" }));
    fireEvent.click(screen.getByRole("button", { name: "Duplicate page About" }));
    expect(callbacks.onDuplicate).toHaveBeenCalledWith(pages[1]!.id);

    fireEvent.click(screen.getByRole("button", { name: "Pages, current page Home" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete page About" }));
    expect(callbacks.onDelete).toHaveBeenCalledWith(pages[1]!.id);
  });

  it("disables deleting the final page and closes on Escape", () => {
    const pages = [pagesFixture()[0]!];
    const callbacks = renderSwitcher(pages, pages[0]!.id);

    fireEvent.click(screen.getByRole("button", { name: "Pages, current page Home" }));
    expect((screen.getByRole("button", { name: "Delete page Home" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Pages in Example site" })).toBeNull();
    expect(callbacks.onDelete).not.toHaveBeenCalled();
  });
});
