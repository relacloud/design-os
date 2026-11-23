import { useEffect, useRef, useState } from "react";
import { useEditorStore } from "../../store/editor-store";
import type { PagePublisher } from "../../types/page-publisher";
import { EditorIcon } from "../EditorIcon";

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
        message: pageChangedDuringPublish ? "Page published; newer edits remain unpublished." : "Page published.",
        url: safePublishedUrl(result.url),
      });
    } catch (cause) {
      if (activeRequest.current !== requestId || pageIdRef.current !== requestPageId) return;
      setFeedback({
        kind: "error",
        message: `Page publish failed: ${cause instanceof Error ? cause.message : String(cause)}`,
      });
    } finally {
      if (activeRequest.current === requestId) {
        activeRequest.current = null;
        setIsPublishing(false);
      }
    }
  }

  return (
    <div className="dos-publish-wrap">
      <button
        type="button"
        className="dos-primary-button dos-publish-button"
        onClick={() => void handlePublish()}
        disabled={isPublishing}
        aria-busy={isPublishing}
        aria-label={isPublishing ? "Publishing page…" : "Publish Page"}
      >
        <EditorIcon name="publish" />
        <span className="dos-toolbar-label">{isPublishing ? "Publishing page…" : "Publish Page"}</span>
      </button>
      {feedback && (
        <span
          role={feedback.kind === "error" ? "alert" : "status"}
          aria-live={feedback.kind === "error" ? "assertive" : "polite"}
          title={feedback.message}
          className={`dos-publish-feedback is-${feedback.kind}`}
        >
          {feedback.message}
        </span>
      )}
      {feedback?.url && (
        <a className="dos-publish-link" href={feedback.url} target="_blank" rel="noopener noreferrer">
          View page
        </a>
      )}
    </div>
  );
}
