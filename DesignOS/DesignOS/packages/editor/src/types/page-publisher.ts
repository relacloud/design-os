import type { PageDocument } from "@designos/core";

export interface PagePublishInput {
  /** Framework-neutral page snapshot authored by the editor. */
  page: PageDocument;
  /** Stable host-owned identity for the page being published. */
  pageId: string;
  /** Optional optimistic-concurrency token from the host's previous save/publish. */
  expectedRevision?: string;
}

export interface PagePublishResult {
  /** Revision returned by the host and used for the next publish request. */
  revision: string;
  /** Optional public URL of the published page. */
  url?: string;
}

/** Host-supplied publishing adapter. Auth, tenant checks and persistence belong to the host. */
export interface PagePublisher {
  publish(input: PagePublishInput): Promise<PagePublishResult>;
}
