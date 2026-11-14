export interface DesignPublishInput {
  /** JSON-serializable site-wide design value supplied by the host. */
  design: unknown;
  /** Stable host-owned identity for the site or design being published. */
  siteId: string;
  /** Optional optimistic-concurrency token returned by the host previously. */
  expectedRevision?: string;
}

export interface DesignPublishResult {
  /** New host-owned design revision. */
  revision: string;
}

/** Host adapter. The host decides whether publishing saves, stages, or deploys the design. */
export interface DesignPublisher {
  publish(input: DesignPublishInput): Promise<DesignPublishResult>;
}
