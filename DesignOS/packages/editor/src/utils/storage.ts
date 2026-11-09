import { PAGE_SCHEMA_VERSION, validatePage, validatePageAgainstRegistry } from "@designos/core";
import type { ComponentRegistry, PageDocument } from "@designos/core";

const STORAGE_KEY = "designos-page";

export function savePage(page: PageDocument, registry?: ComponentRegistry, storageKey = STORAGE_KEY): boolean {
  if (page.version !== PAGE_SCHEMA_VERSION) {
    console.error(`Refusing to save page schema ${page.version}; expected current schema ${PAGE_SCHEMA_VERSION}`);
    return false;
  }
  const validation = validatePage(page);
  const registryIssues = registry ? validatePageAgainstRegistry(page.root, registry) : [];
  if (!validation.valid || registryIssues.length) {
    console.error("Refusing to save an invalid page; existing stored data was preserved", [...validation.issues, ...registryIssues]);
    return false;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(page));
    return true;
  } catch (error) {
    console.error("Failed to save page", error);
    return false;
  }
}

export function loadPage(storageKey = STORAGE_KEY): PageDocument | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(storageKey);
  } catch (error) {
    throw new Error("Unable to read saved page storage", { cause: error });
  }
  if (!raw) return null;

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    throw new Error("Saved page contains invalid JSON; original content was preserved", { cause: error });
  }
  const validation = validatePage(value);
  if (!validation.valid) {
    const details = validation.issues.map((issue) => `${issue.path || "page"}: ${issue.message}`).join("; ");
    throw new Error(`Saved page failed structural validation; original content was preserved: ${details}`);
  }
  return value as PageDocument;
}

export function downloadSavedPage(storageKey = STORAGE_KEY): boolean {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return false;
  const blob = new Blob([raw], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "designos-saved-page-recovery.json";
  anchor.click();
  URL.revokeObjectURL(url);
  return true;
}

/** Explicit destructive reset; never called as an automatic validation recovery. */
export function clearPage(storageKey = STORAGE_KEY): void {
  try {
    localStorage.removeItem(storageKey);
  } catch (error) {
    console.error("Failed to clear page", error);
  }
}
