import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { validatePage } from "@designos/core";
import type { PageDocument } from "@designos/core";
import { Editor, useEditorStore } from "@designos/editor";
import type { DesignPublisher, PagePublisher } from "@designos/editor";
import type { ThemeConfig } from "./openpage/blocks/types";
import { defaultTheme, resolveTheme } from "./openpage/theme-presets";
import { OpenPageThemeDesignPanel } from "./openpage/ThemeDesignPanel";
import { getOpenPagePreviewStyles } from "./openpage/theme-preview";
import { createLocalDemoPublisher, readLocalDemoRevision } from "../../shared-designos/local-demo-publisher";
import { createMemoryPageHistory } from "../../shared-designos/local-demo-history";
import sharedOpenPage from "../../shared-designos/openpage-page.json";
import registry from "./registry";
import { openPageComponents } from "./openpage/components";
import { createOpenPageAgent } from "./page-agent";
import { OpenPageDashboard } from "./openpage/Dashboard";
import {
  createBlankProject,
  createTemplateProject,
  duplicateProject,
  getProjectDraftKey,
  loadProjectCollection,
  renameProject,
  saveProjectCollection,
  updateProjectPage,
  updateProjectTheme,
} from "./openpage/project-store";
import type { OpenPageProject, ProjectStorageLike } from "./openpage/project-store";

const openPageStarter = sharedOpenPage as PageDocument;
const publisherNamespace = "openpage-designos";
const pageAgent = createOpenPageAgent();

type AppRoute = { kind: "dashboard" } | { kind: "editor"; projectId: string; pageId: string };

function parseRoute(hash: string): AppRoute {
  const match = hash.match(/^#\/editor\/([^/]+)\/([^/]+)$/);
  if (!match) return { kind: "dashboard" };
  try {
    return { kind: "editor", projectId: decodeURIComponent(match[1]!), pageId: decodeURIComponent(match[2]!) };
  } catch {
    return { kind: "dashboard" };
  }
}

function getStorage(): ProjectStorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function getLocalRevision(pageId: string): string | undefined {
  try {
    return readLocalDemoRevision(publisherNamespace, pageId);
  } catch {
    return undefined;
  }
}

function getDraftOverride(project: OpenPageProject, pageId: string): PageDocument | undefined {
  const storage = getStorage();
  if (!storage) return undefined;
  try {
    const raw = storage.getItem(getProjectDraftKey(project.id, pageId));
    if (!raw) return undefined;
    const parsed: unknown = JSON.parse(raw);
    return validatePage(parsed).valid ? parsed as PageDocument : undefined;
  } catch {
    return undefined;
  }
}

function readInitialProjects() {
  return loadProjectCollection(getStorage(), openPageStarter, defaultTheme);
}

export default function App() {
  const [initial] = useState(readInitialProjects);
  const [projects, setProjects] = useState(initial.projects);
  const projectsRef = useRef(projects);
  const activeEditorKey = useRef<string | null>(null);
  const storageRef = useRef(getStorage());
  const persistenceAvailable = useRef(initial.persistenceAvailable);
  const [storageWarning, setStorageWarning] = useState(initial.warning);
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(typeof window === "undefined" ? "" : window.location.hash));
  const setPage = useEditorStore((state) => state.setPage);

  const commitProjects = useCallback((update: (current: OpenPageProject[]) => OpenPageProject[]) => {
    const next = update(projectsRef.current);
    projectsRef.current = next;
    setProjects(next);
    if (persistenceAvailable.current && !saveProjectCollection(storageRef.current, next)) {
      persistenceAvailable.current = false;
      setStorageWarning("OpenPage could not save changes to browser storage. Your current work remains available in memory for this session.");
    }
  }, []);

  const navigateTo = useCallback((target: string) => {
    if (typeof window === "undefined") return;
    if (window.location.hash === target) setRoute(parseRoute(target));
    else window.location.hash = target;
  }, []);

  useEffect(() => {
    const handleHashChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (route.kind !== "editor") return;
    const project = projects.find((candidate) => candidate.id === route.projectId);
    if (!project || !project.pages.some((page) => page.id === route.pageId)) navigateTo("#/");
  }, [navigateTo, projects, route]);

  useEffect(() => {
    if (route.kind !== "editor") return;
    return useEditorStore.subscribe((state, previous) => {
      if (state.page !== previous.page) {
        commitProjects((current) => updateProjectPage(current, route.projectId, route.pageId, state.page));
      }
    });
  }, [commitProjects, route]);

  const openProject = useCallback((project: OpenPageProject) => {
    const page = project.pages.find((candidate) => candidate.id === project.activePageId) ?? project.pages[0];
    if (!page) return;
    const restoredDraft = getDraftOverride(project, page.id);
    const document = restoredDraft ?? page.document;
    if (restoredDraft) commitProjects((current) => updateProjectPage(current, project.id, page.id, restoredDraft));
    useEditorStore.getState().reset();
    setPage(document, { recordHistory: false });
    navigateTo(`#/editor/${encodeURIComponent(project.id)}/${encodeURIComponent(page.id)}`);
  }, [commitProjects, navigateTo, setPage]);

  const createBlank = useCallback(() => {
    const project = createBlankProject("Untitled Site", defaultTheme);
    commitProjects((current) => [...current, project]);
    openProject(project);
  }, [commitProjects, openProject]);

  const createTemplate = useCallback(() => {
    const project = createTemplateProject(openPageStarter, defaultTheme);
    commitProjects((current) => [...current, project]);
    openProject(project);
  }, [commitProjects, openProject]);

  const activeProject = route.kind === "editor" ? projects.find((project) => project.id === route.projectId) : undefined;
  const activePage = route.kind === "editor" ? activeProject?.pages.find((page) => page.id === route.pageId) : undefined;

  useEffect(() => {
    if (route.kind !== "editor" || !activeProject || !activePage) {
      activeEditorKey.current = null;
      return;
    }
    const key = `${activeProject.id}:${activePage.id}`;
    if (activeEditorKey.current === key) return;
    activeEditorKey.current = key;
    const restoredDraft = getDraftOverride(activeProject, activePage.id);
    if (restoredDraft) commitProjects((current) => updateProjectPage(current, activeProject.id, activePage.id, restoredDraft));
    useEditorStore.getState().reset();
    setPage(restoredDraft ?? activePage.document, { recordHistory: false });
  }, [activePage, activeProject, commitProjects, route, setPage]);

  const pagePublisher = useMemo<PagePublisher | undefined>(() => {
    if (!activeProject || !activePage) return undefined;
    const localPublisher = createLocalDemoPublisher(publisherNamespace) as PagePublisher;
    return {
      async publish(input) {
        const result = await localPublisher.publish(input);
        commitProjects((current) => current.map((project) => project.id !== activeProject.id ? project : {
          ...project,
          updatedAt: new Date().toISOString(),
          pages: project.pages.map((page) => page.id === activePage.id ? { ...page, snapshotRevision: result.revision } : page),
        }));
        return result;
      },
    };
  }, [activePage, activeProject, commitProjects]);

  const designPublisher = useMemo<DesignPublisher | undefined>(() => {
    if (!activeProject) return undefined;
    return {
      async publish({ design, siteId, expectedRevision }) {
        if (siteId !== activeProject.siteId) throw new Error("The selected site changed before its design could be saved. Reopen the project and retry.");
        const current = projectsRef.current.find((project) => project.id === activeProject.id);
        if (expectedRevision !== undefined && current?.designRevision !== expectedRevision) {
          throw new Error("This site design has a newer saved revision. Reopen the project before saving again.");
        }
        if (typeof design !== "object" || design === null || Array.isArray(design)) throw new Error("The design value is not a valid OpenPage theme.");
        const theme = resolveTheme(design as Partial<ThemeConfig>);
        const revision = `design-${Date.now()}`;
        commitProjects((items) => updateProjectTheme(items, activeProject.id, theme, revision));
        return { revision };
      },
    };
  }, [activeProject, commitProjects]);

  const pageRevision = activePage?.snapshotRevision ?? (activePage ? getLocalRevision(activePage.id) : undefined);
  const history = useMemo(() => activeProject ? createMemoryPageHistory(`${publisherNamespace}:${activeProject.siteId}`) : undefined, [activeProject?.siteId]);

  const handleRename = useCallback((project: OpenPageProject) => {
    const nextName = window.prompt("Rename site", project.name)?.trim();
    if (nextName) commitProjects((current) => renameProject(current, project.id, nextName));
  }, [commitProjects]);

  const handleDuplicate = useCallback((project: OpenPageProject) => {
    const copy = duplicateProject(project);
    commitProjects((current) => [...current, copy]);
  }, [commitProjects]);

  const handleDelete = useCallback((project: OpenPageProject) => {
    if (!window.confirm(`Delete “${project.name}”? This removes the project from this browser and cannot be undone.`)) return;
    commitProjects((current) => current.filter((candidate) => candidate.id !== project.id));
  }, [commitProjects]);

  if (route.kind === "editor" && activeProject && activePage && pagePublisher && designPublisher && history) {
    return <div className="relative h-screen w-screen overflow-hidden bg-bg-0">
      <Editor
        key={`${activeProject.id}:${activePage.id}`}
        registry={registry}
        components={openPageComponents}
        publisher={pagePublisher}
        pageId={activePage.id}
        expectedRevision={pageRevision}
        draftStorageKey={getProjectDraftKey(activeProject.id, activePage.id)}
        history={history}
        design={{
          initialValue: activeProject.theme,
          siteId: activeProject.siteId,
          expectedRevision: activeProject.designRevision,
          Panel: OpenPageThemeDesignPanel,
          getPreviewStyles: getOpenPagePreviewStyles,
          publisher: designPublisher,
        }}
        agent={pageAgent}
        agentPermissions={{
          canEditContent: true,
          canEditImages: true,
          canEditLinks: true,
          canChangeVariants: true,
          canAddComponents: true,
          canRemoveComponents: true,
          canReorderComponents: true,
        }}
      />
      <button type="button" onClick={() => navigateTo("#/")} className="fixed left-[118px] top-2 z-[2000] inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#111114]/95 px-3 text-[11px] font-semibold text-white/80 shadow-lg backdrop-blur transition hover:border-white/20 hover:bg-[#202024] hover:text-white" aria-label="Return to OpenPage dashboard">
        <ArrowLeft size={14} /> <span>Dashboard</span>
      </button>
    </div>;
  }

  return <OpenPageDashboard
    projects={projects}
    storageWarning={storageWarning}
    onOpen={openProject}
    onCreateBlank={createBlank}
    onCreateTemplate={createTemplate}
    onRename={handleRename}
    onDuplicate={handleDuplicate}
    onDelete={handleDelete}
  />;
}
