interface LocalPublishedPage {
  pageId: string;
  page: object;
  revision: string;
  publishedAt: string;
}

export interface LocalDemoPublishInput {
  page: object;
  pageId: string;
  expectedRevision?: string;
}

/** Structural host-adapter contract compatible with @designos/editor's PagePublisher. */
export interface LocalDemoPublisher {
  publish(input: LocalDemoPublishInput): Promise<{ revision: string }>;
}

function storageKey(namespace: string, pageId: string): string {
  return `designos:local-demo-published:${namespace}:${pageId}`;
}

function readRecord(key: string): LocalPublishedPage | undefined {
  const raw = window.localStorage.getItem(key);
  if (raw === null) return undefined;

  const value: unknown = JSON.parse(raw);
  if (
    typeof value !== "object" || value === null ||
    typeof (value as LocalPublishedPage).pageId !== "string" ||
    typeof (value as LocalPublishedPage).revision !== "string" ||
    typeof (value as LocalPublishedPage).publishedAt !== "string" ||
    typeof (value as LocalPublishedPage).page !== "object"
  ) {
    throw new Error("The local demo publication record is invalid; clear its browser storage entry before retrying.");
  }
  return value as LocalPublishedPage;
}

/** Read the local demo revision at app startup so a later publish can use optimistic concurrency. */
export function readLocalDemoRevision(namespace: string, pageId: string): string | undefined {
  if (typeof window === "undefined") return undefined;
  return readRecord(storageKey(namespace, pageId))?.revision;
}

/**
 * Demo-only host adapter. It stores a published PageDocument in this browser's localStorage;
 * it does not deploy a site or provide SaaS persistence, tenant isolation, or authentication.
 */
export function createLocalDemoPublisher(namespace: string): LocalDemoPublisher {
  return {
    async publish({ page, pageId, expectedRevision }) {
      if (typeof window === "undefined") {
        throw new Error("The local demo publisher is available only in a browser.");
      }

      const key = storageKey(namespace, pageId);
      const current = readRecord(key);
      if (expectedRevision !== undefined && current?.revision !== expectedRevision) {
        throw new Error("This demo page has a newer published revision. Reload the app before publishing again.");
      }

      const currentNumber = Number(current?.revision.match(/^local-(\d+)$/)?.[1] ?? 0);
      const revision = `local-${currentNumber + 1}`;
      const record: LocalPublishedPage = {
        pageId,
        page,
        revision,
        publishedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(key, JSON.stringify(record));
      return { revision };
    },
  };
}
