import { describe, expect, it, vi } from "vitest";
import { createPage } from "@designos/core";
import { createOpenPageAgent } from "./page-agent";

const page = createPage("OpenPage");

function input() {
  return {
    request: "Update the page",
    page,
    components: [],
    permissions: {},
    history: [],
    applyPageState: vi.fn(() => ({ status: "applied" as const, versionId: "v1", summary: "Agent: Update the page", changes: [], diagnostics: [] })),
  };
}

describe("OpenPage PageAgent adapter", () => {
  it("sends page context and applies a structured candidate returned by the backend", async () => {
    const candidate = createPage("Candidate");
    const fetcher = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      expect(body.request).toBe("Update the page");
      expect(body.page).toEqual(page);
      return new Response(JSON.stringify({ message: "Updated the page", summary: "Update the page", candidatePage: candidate }), { status: 200 });
    });
    const context = input();
    const result = await createOpenPageAgent({ endpoint: "/api/page-agent", fetcher }).chat(context);
    expect(result.message).toBe("Updated the page");
    expect(context.applyPageState).toHaveBeenCalledWith({ page: candidate, summary: "Update the page", baseRevision: undefined });
    expect(result.applied?.status).toBe("applied");
  });

  it("surfaces backend errors without mutating the page", async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ error: "Not configured" }), { status: 503 }));
    const context = input();
    await expect(createOpenPageAgent({ fetcher }).chat(context)).rejects.toThrow("Not configured");
    expect(context.applyPageState).not.toHaveBeenCalled();
  });
});
