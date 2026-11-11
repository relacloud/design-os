import { useEffect, useRef, useState } from "react";
import { useEditorStore } from "../../store/editor-store";
import type { PagePublisher } from "../../types/page-publisher";

interface Props {
  publisher: PagePublisher;
  pageId: string;
  expectedRevision?: string;
}

type Feedback = {
  kind: "success" | "error";
  message: string;
  url?: string;
} | null;

function safePublishedUrl(url: string | undefined): string | undefined {
  if (!url || typeof window === "undefined") return undefined;
  try {
    const parsed = new URL(url, window.location.href);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return undefined;
    if (url.startsWith("//")) return undefined;
    return url;
  } catch {
    return undefined;
  }
}

export function PublishButton({ publisher, pageId, expectedRevision }: Props) {
  const [isPublishing, setIsPublishing] = useState(false);
  const [revision, setRevision] = useState(expectedRevision);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const sequence = useRef(0);
  const activeRequest = useRef<number | null>(null);
  const pageIdRef = useRef(pageId);
  pageIdRef.current = pageId;

  useEffect(() => {
    sequence.current += 1;
    activeRequest.current = null;
    setIsPublishing(false);
    setRevision(expectedRevision);
    setFeedback(null);
  }, [pageId, expectedRevision]);

  async function handlePublish() {
    if (activeRequest.current !== null) return;

    const requestId = ++sequence.current;
    const requestPageId = pageId;
    activeRequest.current = requestId;
    setIsPublishing(true);
    setFeedback(null);

    const page = structuredClone(useEditorStore.getState().page);
    const pageSnapshot = JSON.stringify(page);

    try {
      const result = await publisher.publish({
        page,
        pageId: requestPageId,
        expectedRevision: revision,
      });
      if (activeRequest.current !== requestId || pageIdRef.current !== requestPageId) return;
      if (!result || typeof result.revision !== "string" || !result.revision.trim()) {
        throw new Error("The publisher did not return a valid revision.");
      }

      setRevision(result.revision);
      const pageChangedDuringPublish = JSON.stringify(useEditorStore.getState().page) !== pageSnapshot;
      setFeedback({
        kind: "success",
        message: pageChangedDuringPublish ? "Published; newer edits remain unpublished." : "Published.",
        url: safePublishedUrl(result.url),
      });
    } catch (cause) {
      if (activeRequest.current !== requestId || pageIdRef.current !== requestPageId) return;
      setFeedback({
        kind: "error",
        message: `Publish failed: ${cause instanceof Error ? cause.message : String(cause)}`,
      });
    } finally {
      if (activeRequest.current === requestId) {
        activeRequest.current = null;
        setIsPublishing(false);
      }
    }
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <button
        type="button"
        className="dos-primary-button"
        onClick={() => void handlePublish()}
        disabled={isPublishing}
        aria-busy={isPublishing}
        style={{
          padding: "6px 12px",
          border: "1px solid #1d4ed8",
          borderRadius: 6,
          cursor: isPublishing ? "wait" : "pointer",
          background: "#2563eb",
          color: "#ffffff",
          fontSize: 12,
        }}
      >
        {isPublishing ? "Publishing…" : "Publish"}
      </button>
      {feedback && (
        <span
          role={feedback.kind === "error" ? "alert" : "status"}
          aria-live={feedback.kind === "error" ? "assertive" : "polite"}
          title={feedback.message}
          style={{
            maxWidth: 220,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            fontSize: 12,
            color: feedback.kind === "error" ? "#b91c1c" : "#166534",
          }}
        >
          {feedback.message}
        </span>
      )}
      {feedback?.url && (
        <a href={feedback.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>
          View page
        </a>
      )}
    </div>
  );
}
