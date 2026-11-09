import { cloneNode, createPage, validatePage } from "@designos/core";
import type { PageDocument } from "@designos/core";
import type { ThemeConfig } from "./blocks/types";
import { defaultTheme } from "./theme-presets";

export const PROJECTS_STORAGE_KEY = "openpage-designos:projects:v1";
const LEGACY_DRAFT_KEY = "designos-page";
const LEGACY_DESIGN_KEY = "openpage-designos:site-design";
const PROJECT_COLLECTION_VERSION = 1;
const THEME_COLOR_KEYS = ["bg0", "bg1", "bg2", "bg3", "bg4", "bg5", "text0", "text1", "text2", "text3", "accent", "accentDim", "borderDefault", "borderSubtle", "borderHover"] as const;
const THEME_FONT_KEYS = ["fontSans", "fontDisplay", "fontMono"] as const;

export type ProjectStatus = "draft" | "published";

export interface OpenPageProjectPage {
  id: string;
  name: string;
  path: string;
  document: PageDocument;
  /** Last local page-snapshot revision; it is not a deployment revision. */
  snapshotRevision?: string;
}

export interface OpenPageProject {
  id: string;
  siteId: string;
  name: string;
  status: ProjectStatus;
  updatedAt: string;
  activePageId: string;
  pages: OpenPageProjectPage[];
  theme: ThemeConfig;
  designRevision?: string;
  settings: Record<string, unknown>;
  deployment?: { url?: string; deploymentId?: string; deployedAt?: string };
}

export interface ProjectStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface ProjectLoadResult {
  projects: OpenPageProject[];
  persistenceAvailable: boolean;
  warning?: string;
}

function newId(prefix: string): string {
  const token = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${token}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPageDocument(value: unknown): value is PageDocument {
  try {
    return validatePage(value).valid;
  } catch {
    return false;
  }
}

function normalizeTheme(value: unknown, fallback: ThemeConfig = defaultTheme): ThemeConfig {
  const source = isRecord(value) ? value : {};
  const result = { ...fallback };
  for (const key of THEME_COLOR_KEYS) {
    const color = source[key];
    if (typeof color === "string" && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(color)) result[key] = color;
  }
  for (const key of THEME_FONT_KEYS) {
    const font = source[key];
    if (typeof font === "string" && /^[A-Za-z0-9 _-]{1,64}$/.test(font)) result[key] = font;
  }
  for (const key of ["radius", "radiusLg"] as const) {
    const radius = source[key];
    if (typeof radius === "number" && Number.isFinite(radius)) result[key] = Math.max(0, Math.min(48, radius));
  }
  return result;
}

function isProjectPage(value: unknown): value is OpenPageProjectPage {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" && typeof value.name === "string" && typeof value.path === "string" && isPageDocument(value.document);
}

function isProject(value: unknown): value is OpenPageProject {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" && typeof value.siteId === "string" && typeof value.name === "string" &&
    (value.status === "draft" || value.status === "published") && typeof value.updatedAt === "string" &&
    typeof value.activePageId === "string" && Array.isArray(value.pages) && value.pages.length > 0 && value.pages.every(isProjectPage) &&
    isRecord(value.theme) && isRecord(value.settings);
}

function readLegacyTheme(storage: ProjectStorageLike, fallback: ThemeConfig): { theme: ThemeConfig; revision?: string } {
  try {
    const raw = storage.getItem(LEGACY_DESIGN_KEY);
    if (!raw) return { theme: fallback };
    const saved: unknown = JSON.parse(raw);
    if (!isRecord(saved)) return { theme: fallback };
    return { theme: normalizeTheme(saved.theme, fallback), revision: typeof saved.revision === "string" ? saved.revision : undefined };
  } catch {
    return { theme: fallback };
  }
}

function readLegacyDraft(storage: ProjectStorageLike, fallback: PageDocument): PageDocument {
  try {
    const raw = storage.getItem(LEGACY_DRAFT_KEY);
    if (!raw) return structuredClone(fallback);
    const parsed: unknown = JSON.parse(raw);
    return isPageDocument(parsed) ? parsed : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function createInitialProject(storage: ProjectStorageLike | null, starter: PageDocument, theme: ThemeConfig): OpenPageProject {
  const legacyTheme = storage ? readLegacyTheme(storage, theme) : { theme };
  const document = storage ? readLegacyDraft(storage, starter) : structuredClone(starter);
  const now = new Date().toISOString();
  const page: OpenPageProjectPage = {
    id: "openpage-starter",
    name: document.meta.title || "Home",
    path: "/",
    document,
  };
  return {
    id: "project-openpage-starter",
    siteId: "openpage-main-site",
    name: "OpenPage Starter",
    status: "draft",
    updatedAt: now,
    activePageId: page.id,
    pages: [page],
    theme: legacyTheme.theme,
    designRevision: legacyTheme.revision,
    settings: {},
  };
}

export function loadProjectCollection(
  storage: ProjectStorageLike | null,
  starter: PageDocument,
  theme: ThemeConfig = defaultTheme,
): ProjectLoadResult {
  const initial = createInitialProject(storage, starter, theme);
  if (!storage) {
    return { projects: [initial], persistenceAvailable: false, warning: "Browser storage is unavailable. Changes will remain in memory for this session." };
  }

  let raw: string | null;
  try {
    raw = storage.getItem(PROJECTS_STORAGE_KEY);
  } catch {
    return { projects: [initial], persistenceAvailable: false, warning: "OpenPage could not read browser storage. Existing data was left untouched; changes will remain in memory." };
  }

  if (raw !== null) {
    try {
      const collection: unknown = JSON.parse(raw);
      if (isRecord(collection) && collection.version === PROJECT_COLLECTION_VERSION && Array.isArray(collection.projects) && collection.projects.every(isProject)) {
        return { projects: collection.projects.map((project) => ({ ...project, theme: normalizeTheme(project.theme) })), persistenceAvailable: true };
      }
    } catch {
      // Preserve malformed storage; the dashboard remains usable in memory below.
    }
    return { projects: [initial], persistenceAvailable: false, warning: "Saved OpenPage projects could not be validated. The original data is preserved; changes will remain in memory until it is recovered." };
  }

  try {
    storage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify({ version: PROJECT_COLLECTION_VERSION, projects: [initial] }));
    return { projects: [initial], persistenceAvailable: true };
  } catch {
    return { projects: [initial], persistenceAvailable: false, warning: "OpenPage could not save to browser storage. Changes will remain in memory for this session." };
  }
}

export function saveProjectCollection(storage: ProjectStorageLike | null, projects: OpenPageProject[]): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify({ version: PROJECT_COLLECTION_VERSION, projects }));
    return true;
  } catch {
    return false;
  }
}

function withFreshPageIds(document: PageDocument, title: string): PageDocument {
  return { ...structuredClone(document), meta: { ...document.meta, title }, root: cloneNode(document.root) };
}

function makeProject(name: string, sourceDocument: PageDocument, theme: ThemeConfig): OpenPageProject {
  const id = newId("project");
  const pageId = newId("page");
  const document = withFreshPageIds(sourceDocument, name);
  const page: OpenPageProjectPage = { id: pageId, name: "Home", path: "/", document };
  return {
    id,
    siteId: newId("site"),
    name,
    status: "draft",
    updatedAt: new Date().toISOString(),
    activePageId: pageId,
    pages: [page],
    theme: normalizeTheme(theme),
    settings: {},
  };
}

export function createBlankProject(name = "Untitled Site", theme: ThemeConfig = defaultTheme): OpenPageProject {
  return makeProject(name, createPage("Home"), theme);
}

export function createTemplateProject(starter: PageDocument, theme: ThemeConfig = defaultTheme, name = "OpenPage Starter Template"): OpenPageProject {
  return makeProject(name, starter, theme);
}

export function duplicateProject(project: OpenPageProject): OpenPageProject {
  const id = newId("project");
  const pages = project.pages.map((page) => ({
    id: newId("page"),
    name: page.name,
    path: page.path,
    document: withFreshPageIds(page.document, page.document.meta.title || page.name),
  }));
  const activeIndex = Math.max(0, project.pages.findIndex((page) => page.id === project.activePageId));
  return {
    id,
    siteId: newId("site"),
    name: `${project.name} copy`,
    status: "draft",
    updatedAt: new Date().toISOString(),
    activePageId: pages[activeIndex]?.id ?? pages[0]!.id,
    pages,
    theme: normalizeTheme(project.theme),
    settings: structuredClone(project.settings),
  };
}

export function updateProjectPage(
  projects: OpenPageProject[], projectId: string, pageId: string, document: PageDocument,
): OpenPageProject[] {
  return projects.map((project) => project.id !== projectId ? project : {
    ...project,
    status: "draft",
    updatedAt: new Date().toISOString(),
    pages: project.pages.map((page) => page.id === pageId ? { ...page, document: structuredClone(document), name: document.meta.title || page.name } : page),
  });
}

export function updateProjectTheme(projects: OpenPageProject[], projectId: string, theme: ThemeConfig, designRevision?: string): OpenPageProject[] {
  return projects.map((project) => project.id !== projectId ? project : {
    ...project,
    status: "draft",
    updatedAt: new Date().toISOString(),
    theme: normalizeTheme(theme),
    designRevision,
  });
}

export function renameProject(projects: OpenPageProject[], projectId: string, name: string): OpenPageProject[] {
  return projects.map((project) => project.id !== projectId ? project : {
    ...project,
    name,
    updatedAt: new Date().toISOString(),
  });
}

export function getProjectDraftKey(projectId: string, pageId: string): string {
  return `openpage-designos:draft:v1:${projectId}:${pageId}`;
}
