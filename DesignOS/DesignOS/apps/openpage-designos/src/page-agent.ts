import type { PageAgent, PageAgentChatInput, PageAgentChatResult } from "@designos/editor";

export interface OpenPageAgentOptions {
  endpoint?: string;
  fetcher?: typeof fetch;
}

interface AgentApiResponse {
  message: string;
  summary?: string;
  candidatePage?: PageAgentChatInput["page"];
  baseRevision?: string;
}

/**
 * Browser-safe OpenPage adapter. The model provider and API key stay behind
 * the configured backend endpoint; only page-authoring context crosses here.
 */
export function createOpenPageAgent(options: OpenPageAgentOptions = {}): PageAgent {
  const endpoint = options.endpoint ?? import.meta.env.VITE_PAGE_AGENT_API_URL ?? "/api/page-agent";
  const fetcher = options.fetcher ?? fetch;

  return {
    async chat(input): Promise<PageAgentChatResult> {
      const response = await fetcher(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request: input.request,
          page: input.page,
          pageId: input.pageId,
          selectedNodeId: input.selectedNodeId,
          components: input.components,
          permissions: input.permissions,
          history: input.history,
          baseRevision: input.baseRevision,
        }),
      });

      let payload: AgentApiResponse | { error?: string } = {};
      try {
        payload = await response.json() as AgentApiResponse | { error?: string };
      } catch {
        // Preserve a useful HTTP error below when the backend did not return JSON.
      }
      if (!response.ok) {
        throw new Error(("error" in payload && payload.error) || `Page Assistant request failed (${response.status})`);
      }
      if (!payload || typeof (payload as AgentApiResponse).message !== "string") {
        throw new Error("Page Assistant returned an invalid response");
      }

      const result = payload as AgentApiResponse;
      if (!result.candidatePage) return { message: result.message };
      const applied = input.applyPageState({
        page: result.candidatePage,
        summary: result.summary ?? result.message,
        baseRevision: result.baseRevision ?? input.baseRevision,
      });
      return { message: result.message, applied };
    },
  };
}
