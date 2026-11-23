// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createPage } from "@designos/core";
import { useEditorStore } from "../../store/editor-store";
import { PublishButton } from "./PublishButton";
import type { PagePublishInput, PagePublishResult, PagePublisher } from "../../types/page-publisher";

afterEach(() => {
  cleanup();
  useEditorStore.getState().reset();
  vi.restoreAllMocks();
});

describe("PublishButton", () => {
  it("publishes a detached snapshot, chains the returned revision, and offers a safe returned URL", async () => {
    const page = createPage("Customer page");
    useEditorStore.getState().setPage(page);
    const publish = vi.fn(async (_input: PagePublishInput): Promise<PagePublishResult> => ({ revision: "rev-2", url: "/published/customer-page" }));
    const publisher: PagePublisher = { publish };
    render(<PublishButton publisher={publisher} pageId="page-123" expectedRevision="rev-1" />);

    fireEvent.click(screen.getByRole("button", { name: "Publish Page" }));
    expect((await screen.findByRole("status")).textContent).toContain("Page published.");
    expect(publish).toHaveBeenCalledTimes(1);
    const firstInput = publish.mock.calls[0][0];
    expect(firstInput.page).toEqual(page);
    expect(firstInput.page).not.toBe(page);
    expect(firstInput.page.root).not.toBe(page.root);
    expect(firstInput.pageId).toBe("page-123");
    expect(firstInput.expectedRevision).toBe("rev-1");
    expect(screen.getByRole("link", { name: "View page" }).getAttribute("href")).toBe("/published/customer-page");

    fireEvent.click(screen.getByRole("button", { name: "Publish Page" }));
    expect((await screen.findByRole("status")).textContent).toContain("Page published.");
    expect(publish.mock.calls[1][0].expectedRevision).toBe("rev-2");
  });

  it("reports when edits are made while a publish request is in flight", async () => {
    let resolvePublish!: (result: PagePublishResult) => void;
    const publish = vi.fn((_input: PagePublishInput) => new Promise<PagePublishResult>((resolve) => { resolvePublish = resolve; }));
    const publisher: PagePublisher = { publish };
    useEditorStore.getState().setPage(createPage("Snapshot"));
    render(<PublishButton publisher={publisher} pageId="page-123" />);

    fireEvent.click(screen.getByRole("button", { name: "Publish Page" }));
    expect((screen.getByRole("button", { name: "Publishing page…" }) as HTMLButtonElement).disabled).toBe(true);
    useEditorStore.getState().setPage(createPage("Newer edit"));
    resolvePublish({ revision: "rev-1" });

    expect((await screen.findByRole("status")).textContent).toContain("newer edits remain unpublished");
  });

  it("announces publisher failures and rejects unsafe returned URLs", async () => {
    const publish = vi.fn(async (_input: PagePublishInput): Promise<PagePublishResult> => {
      throw new Error("Conflict: revision is stale");
    });
    const publisher: PagePublisher = { publish };
    render(<PublishButton publisher={publisher} pageId="page-123" />);

    fireEvent.click(screen.getByRole("button", { name: "Publish Page" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Page publish failed: Conflict: revision is stale");

    const unsafePublisher: PagePublisher = {
      publish: async () => ({ revision: "rev-2", url: "javascript:alert(1)" }),
    };
    cleanup();
    render(<PublishButton publisher={unsafePublisher} pageId="page-123" />);
    fireEvent.click(screen.getByRole("button", { name: "Publish Page" }));
    expect((await screen.findByRole("status")).textContent).toContain("Page published.");
    expect(screen.queryByRole("link", { name: "View page" })).toBeNull();
  });
});
