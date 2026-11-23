import type { PageDocument } from "@designos/core";

export interface PageHistoryEntry {
  /** Stable identity for this snapshot within the page history. */
  id: string;
  /** Framework-neutral authored page snapshot. */
  page: PageDocument;
  /** Human-readable mutation description shown by the History UI. */
  label: string;
  /** Origin of the committed change. */
  source?: "manual" | "agent" | "restore";
  /** Creation time in epoch milliseconds. */
  timestamp: number;
}

export interface PageHistoryLoadInput {
  pageId: string;
}

export interface PageHistorySaveInput {
  pageId: string;
  entries: PageHistoryEntry[];
}

/**
 * Host-owned history persistence seam. The editor remains usable without an
 * adapter; hosts may provide memory, browser, API, or database persistence.
 */
export interface PageHistoryPersistence {
  load(input: PageHistoryLoadInput): Promise<PageHistoryEntry[]>;
  save(input: PageHistorySaveInput): Promise<void>;
  clear?(input: PageHistoryLoadInput): Promise<void>;
}
