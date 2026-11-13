import { useState } from "react";
import type { ComponentRegistry } from "@designos/core";
import { useEditorStore } from "../../store/editor-store";
import { projectPublicComponents } from "../../types/page-agent";
import type { PageAgent, PageAgentPermissions, PageAgentChatResult } from "../../types/page-agent";
import { validatePageAgentState } from "../../page-agent-validation";

interface Props {
  agent: PageAgent;
  registry: ComponentRegistry;
  pageId?: string;
  permissions?: PageAgentPermissions;
  baseRevision?: string;
}

export function PageAssistant({ agent, registry, pageId, permissions = {}, baseRevision }: Props) {
  const open = useEditorStore((state) => state.assistantOpen);
  const toggle = useEditorStore((state) => state.toggleAssistant);
  const page = useEditorStore((state) => state.page);
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  const history = useEditorStore((state) => state.past);
  const applyPageState = useEditorStore((state) => state.applyPageState);
  const [request, setRequest] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "user" | "agent"; text: string }>>([]);
  const [busy, setBusy] = useState(false);

  async function send() {
    const text = request.trim();
    if (!text || busy) return;
    setRequest("");
    setMessages((current) => [...current, { role: "user", text }]);
    setBusy(true);
    try {
      let result: PageAgentChatResult;
      result = await agent.chat({
        request: text,
        pageId,
        page,
        selectedNodeId,
        components: projectPublicComponents(registry, permissions),
        permissions,
        history,
        baseRevision,
        applyPageState: ({ page: candidate, summary, baseRevision: candidateRevision }) => {
          if (candidateRevision && baseRevision && candidateRevision !== baseRevision) {
            return { status: "rejected", changes: [], diagnostics: [{ path: "baseRevision", message: "The page changed while the assistant was working.", severity: "error" }] };
          }
          const validation = validatePageAgentState(useEditorStore.getState().page, candidate, registry, permissions);
          if (!validation.valid) {
            return { status: "rejected", changes: validation.changes, diagnostics: validation.diagnostics };
          }
          return applyPageState(candidate, { label: `Agent: ${summary}`, source: "agent", changes: validation.changes });
        },
      });
      const appliedText = result.applied?.status === "applied"
        ? `${result.message}\n\nVersion created: ${result.applied.summary}`
        : result.message;
      setMessages((current) => [...current, { role: "agent", text: appliedText }]);
    } catch (error) {
      setMessages((current) => [...current, { role: "agent", text: error instanceof Error ? error.message : "The assistant could not complete that request." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className={`dos-assistant-drawer ${open ? "is-open" : ""}`} aria-label="Page Assistant" aria-hidden={!open}>
      <div className="dos-assistant-header">
        <div><strong>Page Assistant</strong><span>Page data only</span></div>
        <button type="button" onClick={toggle} aria-label="Close Page Assistant">×</button>
      </div>
      <div className="dos-assistant-messages" aria-live="polite">
        {messages.length === 0 && <p className="dos-assistant-empty">Ask me to update the page using the components and fields available to you.</p>}
        {messages.map((message, index) => <div className={`dos-assistant-message ${message.role}`} key={`${message.role}-${index}`}>{message.text}</div>)}
        {busy && <div className="dos-assistant-message agent">Working with the current page JSON…</div>}
      </div>
      <div className="dos-assistant-input">
        <textarea value={request} onChange={(event) => setRequest(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }} placeholder="Describe a page change…" aria-label="Page Assistant request" />
        <button type="button" className="dos-primary-button" disabled={busy || !request.trim()} onClick={() => void send()}>Send</button>
      </div>
    </aside>
  );
}
