import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { validatePage } from "@designos/core";
import type { PageDocument } from "@designos/core";
import { Editor, useEditorStore } from "@designos/editor";
import type { DesignPublisher, PagePublisher } from "@designos/editor";
import type { ThemeConfig } from "./openpage/blocks/types";
import { defaultTheme, resolveTheme } from "./openpage/theme-presets";
import { OpenPageThemeDesignPanel } from "./openpage/ThemeDesignPanel";
import { PageSwitcher } from "./openpage/PageSwitcher";
import { getOpenPagePreviewStyles } from "./openpage/theme-preview";
import { createLocalDemoPublisher, readLocalDemoRevision } from "../../shared-designos/local-demo-publisher";
import { createMemoryPageHistory } from "../../shared-designos/local-demo-history";
import multiPageSiteJson from "./openpage/multipage-site.json";
import registry from "./registry";
import { openPageComponents } from "./openpage/components";
import { createOpenPageAgent } from "./page-agent";
import { OpenPageDashboard } from "./openpage/Dashboard";
import {
  createBlankProject,
  createMultiPageTemplateProject,
  createProjectPage,
  deleteProjectPage,
  duplicateProject,
  duplicateProjectPage,
  getProjectDraftKey,
  loadProjectCollection,
  renameProject,
  renameProjectPage,
  saveProjectCollection,
  setActiveProjectPage,
  updateProjectPage,
  updateProjectTheme,
} from "./openpage/project-store";
import type { OpenPageProject, ProjectPageTemplate, ProjectStorageLike } from "./openpage/project-store";

const openPageSite = multiPageSiteJson as { name: string; theme: ThemeConfig; pages: ProjectPageTemplate[] };
const openPageStarter = openPageSite.pages[0]!.document as PageDocument;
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

function removeLocalPageDraft(storage: ProjectStorageLike | null, projectId: string, pageId: string) {
  try { storage?.removeItem?.(getProjectDraftKey(projectId, pageId)); } catch { /* Removing an orphaned draft is best-effort. */ }
}

function readInitialProjects() {
  return loadProjectCollection(getStorage(), openPageStarter, openPageSite.theme, openPageSite.pages);
}

export default function App() {
  const [initial] = useState(readInitialProjects);
  const [projects, setProjects] = useState(initial.projects);
  const projectsRef = useRef(projects);
  const activeEditorKey = useRef<string | null>(null);
  const suppressStoreCommit = useRef(false);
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
    if (window.location.hash !== target) window.location.hash = target;
    setRoute(parseRoute(target));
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
    suppressStoreCommit.current = false;
    return useEditorStore.subscribe((state, previous) => {
      if (!suppressStoreCommit.current && state.page !== previous.page) {
        commitProjects((current) => updateProjectPage(current, route.projectId, route.pageId, state.page));
      }
    });
  }, [commitProjects, route]);

  const openProjectPage = useCallback((projectId: string, pageId: string) => {
    let project = projectsRef.current.find((candidate) => candidate.id === projectId);
    if (!project || !project.pages.some((candidate) => candidate.id === pageId)) return;
    if (project.activePageId !== pageId) {
      const nextProjects = setActiveProjectPage(projectsRef.current, projectId, pageId);
      commitProjects(() => nextProjects);
      project = nextProjects.find((candidate) => candidate.id === projectId);
    }
    if (!project) return;
    const page = project.pages.find((candidate) => candidate.id === pageId);
    if (!page) return;
    const restoredDraft = getDraftOverride(project, page.id);
    const document = restoredDraft ?? page.document;
    if (restoredDraft) commitProjects((current) => updateProjectPage(current, projectId, page.id, restoredDraft));
    suppressStoreCommit.current = true;
    useEditorStore.getState().reset();
    setPage(document, { recordHistory: false });
    navigateTo(`#/editor/${encodeURIComponent(projectId)}/${encodeURIComponent(page.id)}`);
  }, [commitProjects, navigateTo, setPage]);

  const openProject = useCallback((project: OpenPageProject) => {
    const page = project.pages.find((candidate) => candidate.id === project.activePageId) ?? project.pages[0];
    if (page) openProjectPage(project.id, page.id);
  }, [openProjectPage]);

  const createBlank = useCallback(() => {
    const project = createBlankProject("Untitled Site", defaultTheme);
    commitProjects((current) => [...current, project]);
    openProject(project);
  }, [commitProjects, openProject]);

  const createTemplate = useCallback(() => {
    const project = createMultiPageTemplateProject(openPageSite.pages, openPageSite.theme, openPageSite.name);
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
    if (activeProject.activePageId !== activePage.id) {
      commitProjects((current) => setActiveProjectPage(current, activeProject.id, activePage.id));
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
  const history = useMemo(() => activeProject ? createMemoryPageHistory(`${publisherNamespace}:${activeProject.siteId}:${activeProject.id}`) : undefined, [activeProject?.siteId, activeProject?.id]);

  const handleRename = useCallback((project: OpenPageProject) => {
    const nextName = window.prompt("Rename site", project.name)?.trim();
    if (nextName) commitProjects((current) => renameProject(current, project.id, nextName));
  }, [commitProjects]);

  const handleDuplicate = useCallback((project: OpenPageProject) => {
    const copy = duplicateProject(project);
    commitProjects((current) => [...current, copy]);
  }, [commitProjects]);

  const handleCreatePage = useCallback(() => {
    if (!activeProject) return;
    const nextProjects = createProjectPage(projectsRef.current, activeProject.id);
    const nextProject = nextProjects.find((project) => project.id === activeProject.id);
    if (!nextProject) return;
    commitProjects(() => nextProjects);
    openProjectPage(nextProject.id, nextProject.activePageId);
  }, [activeProject, commitProjects, openProjectPage]);

  const handleDuplicatePage = useCallback((pageId: string) => {
    if (!activeProject) return;
    const nextProjects = duplicateProjectPage(projectsRef.current, activeProject.id, pageId);
    const nextProject = nextProjects.find((project) => project.id === activeProject.id);
    if (!nextProject || nextProject.activePageId === activeProject.activePageId) return;
    commitProjects(() => nextProjects);
    openProjectPage(nextProject.id, nextProject.activePageId);
  }, [activeProject, commitProjects, openProjectPage]);

  const handleRenamePage = useCallback((page: OpenPageProject["pages"][number]) => {
    if (!activeProject) return;
    const name = window.prompt("Rename page", page.name)?.trim();
    if (name) commitProjects((current) => renameProjectPage(current, activeProject.id, page.id, name));
  }, [activeProject, commitProjects]);

  const handleDeletePage = useCallback((pageId: string) => {
    if (!activeProject || activeProject.pages.length <= 1) return;
    const page = activeProject.pages.find((candidate) => candidate.id === pageId);
    if (!page || !window.confirm(`Delete page “${page.name}”? This cannot be undone.`)) return;
    const nextProjects = deleteProjectPage(projectsRef.current, activeProject.id, pageId);
    const nextProject = nextProjects.find((project) => project.id === activeProject.id);
    if (!nextProject || nextProject.pages.length === activeProject.pages.length) return;
    commitProjects(() => nextProjects);
    removeLocalPageDraft(storageRef.current, activeProject.id, pageId);
    void history?.clear?.({ pageId })?.catch(() => undefined);
    if (pageId === activePage?.id) openProjectPage(nextProject.id, nextProject.activePageId);
  }, [activePage?.id, activeProject, commitProjects, history, openProjectPage]);

  const handleDelete = useCallback((project: OpenPageProject) => {
    if (!window.confirm(`Delete “${project.name}”? This removes the project from this browser and cannot be undone.`)) return;
    const projectHistory = createMemoryPageHistory(`${publisherNamespace}:${project.siteId}:${project.id}`);
    for (const page of project.pages) {
      removeLocalPageDraft(storageRef.current, project.id, page.id);
      void projectHistory.clear?.({ pageId: page.id })?.catch(() => undefined);
    }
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
      <PageSwitcher
        projectName={activeProject.name}
        pages={activeProject.pages}
        activePageId={activePage.id}
        onSelect={(pageId) => openProjectPage(activeProject.id, pageId)}
        onCreate={handleCreatePage}
        onRename={handleRenamePage}
        onDuplicate={handleDuplicatePage}
        onDelete={handleDeletePage}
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
