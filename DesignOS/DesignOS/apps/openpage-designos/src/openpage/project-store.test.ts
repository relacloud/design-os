import { describe, expect, it } from "vitest";
import { createPage } from "@designos/core";
import { defaultTheme } from "./theme-presets";
import {
  PROJECTS_STORAGE_KEY,
  createBlankProject,
  createMultiPageTemplateProject,
  createProjectPage,
  createTemplateProject,
  deleteProjectPage,
  duplicateProject,
  duplicateProjectPage,
  loadProjectCollection,
  renameProjectPage,
  saveProjectCollection,
  setActiveProjectPage,
  updateProjectPage,
} from "./project-store";
import type { ProjectStorageLike } from "./project-store";

class MemoryStorage implements ProjectStorageLike {
  values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

describe("OpenPage project repository", () => {
  it("seeds a multipage site and clones every template page with unique identities", () => {
    const pages = [
      { name: "Home", path: "/", document: createPage("Northstar Home") },
      { name: "Features", path: "/features", document: createPage("Northstar Features") },
      { name: "Pricing", path: "/pricing", document: createPage("Northstar Pricing") },
    ];
    const storage = new MemoryStorage();
    const seeded = loadProjectCollection(storage, pages[0]!.document, defaultTheme, pages);
    const template = createMultiPageTemplateProject(pages, defaultTheme, "Northstar Studio");

    expect(seeded.projects[0]?.pages.map(({ name, path }) => ({ name, path }))).toEqual(pages.map(({ name, path }) => ({ name, path })));
    expect(template.pages).toHaveLength(3);
    expect(template.name).toBe("Northstar Studio");
    expect(new Set(template.pages.map((page) => page.id)).size).toBe(3);
    expect(template.pages[0]?.document.root.id).not.toBe(pages[0]?.document.root.id);
    expect(template.pages[1]?.document.root.id).not.toBe(pages[1]?.document.root.id);
    expect(template.activePageId).toBe(template.pages[0]?.id);
  });

  it("seeds a project once and migrates a valid legacy draft and design", () => {
    const storage = new MemoryStorage();
    const legacyDraft = createPage("Previously edited landing page");
    legacyDraft.root.children.push({ id: "legacy-hero", type: "hero", props: { headline: "Keep this work" }, children: [] });
    storage.setItem("designos-page", JSON.stringify(legacyDraft));
    storage.setItem("openpage-designos:site-design", JSON.stringify({ theme: { accent: "#0ea5e9" }, revision: "design-4" }));

    const result = loadProjectCollection(storage, createPage("Starter"), defaultTheme);

    expect(result.persistenceAvailable).toBe(true);
    expect(result.projects).toHaveLength(1);
    expect(result.projects[0]?.pages[0]?.document.meta.title).toBe("Previously edited landing page");
    expect(result.projects[0]?.theme.accent).toBe("#0ea5e9");
    expect(result.projects[0]?.designRevision).toBe("design-4");
    expect(JSON.parse(storage.getItem(PROJECTS_STORAGE_KEY) ?? "{}").projects).toHaveLength(1);
  });

  it("preserves malformed stored projects and falls back to a non-persisted starter", () => {
    const storage = new MemoryStorage();
    const corrupt = "{not valid json";
    storage.setItem(PROJECTS_STORAGE_KEY, corrupt);

    const result = loadProjectCollection(storage, createPage("Starter"), defaultTheme);

    expect(result.persistenceAvailable).toBe(false);
    expect(result.warning).toMatch(/original data is preserved/i);
    expect(result.projects).toHaveLength(1);
    expect(storage.getItem(PROJECTS_STORAGE_KEY)).toBe(corrupt);
  });

  it("creates a truly blank project and a cloned starter template with unique identities", () => {
    const blank = createBlankProject("Blank site", defaultTheme);
    const template = createTemplateProject(createPage("Template"), defaultTheme, "Starter site");

    expect(blank.pages[0]?.document.root.children).toEqual([]);
    expect(blank.pages[0]?.document.meta.title).toBe("Blank site");
    expect(template.pages[0]?.document.meta.title).toBe("Starter site");
    expect(template.id).not.toBe(blank.id);
    expect(template.siteId).not.toBe(blank.siteId);
    expect(template.pages[0]?.id).not.toBe(blank.pages[0]?.id);
  });

  it("duplicates projects with fresh project, site, page, and node IDs while retaining design", () => {
    const source = createTemplateProject(createPage("Original"), defaultTheme, "Original");
    source.pages[0]!.document.root.children.push({ id: "source-node", type: "hero", props: { headline: "Hello" }, children: [] });
    source.theme.accent = "#8b5cf6";
    const copy = duplicateProject(source);

    expect(copy.id).not.toBe(source.id);
    expect(copy.siteId).not.toBe(source.siteId);
    expect(copy.pages[0]?.id).not.toBe(source.pages[0]?.id);
    expect(copy.pages[0]?.document.root.id).not.toBe(source.pages[0]?.document.root.id);
    expect(copy.pages[0]?.document.root.children[0]?.id).not.toBe(source.pages[0]?.document.root.children[0]?.id);
    expect(copy.theme.accent).toBe("#8b5cf6");
    expect(copy.status).toBe("draft");
    expect(copy.name).toBe("Original copy");
  });

  it("creates and renames pages without coupling display names to document metadata or paths", () => {
    const project = createBlankProject("Site");
    const firstPage = project.pages[0]!;
    const created = createProjectPage([project], project.id, "About");
    const multiPageProject = created[0]!;
    const about = multiPageProject.pages[1]!;

    expect(multiPageProject.pages).toHaveLength(2);
    expect(multiPageProject.activePageId).toBe(about.id);
    expect(about.path).toBe("/about");
    expect(about.document.root.children).toEqual([]);

    const renamed = renameProjectPage(created, project.id, about.id, "Company")[0]!;
    expect(renamed.pages[1]?.name).toBe("Company");
    expect(renamed.pages[1]?.path).toBe("/about");
    expect(renamed.pages[1]?.document.meta.title).toBe(about.document.meta.title);

    const editedDocument = structuredClone(firstPage.document);
    editedDocument.meta.title = "Content title only";
    const contentUpdated = updateProjectPage([renamed], project.id, firstPage.id, editedDocument)[0]!;
    expect(contentUpdated.pages[0]?.name).toBe(firstPage.name);
    expect(contentUpdated.pages[0]?.document.meta.title).toBe("Content title only");
  });

  it("duplicates page documents with fresh IDs and unique display names and paths", () => {
    const project = createBlankProject("Site");
    const withAbout = createProjectPage([project], project.id, "About");
    const source = withAbout[0]!.pages[1]!;
    source.document.root.children.push({ id: "about-child", type: "hero", props: { headline: "About" }, children: [] });
    const copied = duplicateProjectPage(withAbout, project.id, source.id)[0]!;
    const duplicate = copied.pages[2]!;

    expect(copied.activePageId).toBe(duplicate.id);
    expect(duplicate.name).toBe("About copy");
    expect(duplicate.path).toBe("/about-copy");
    expect(duplicate.document.meta.title).toBe(source.document.meta.title);
    expect(duplicate.id).not.toBe(source.id);
    expect(duplicate.document.root.id).not.toBe(source.document.root.id);
    expect(duplicate.document.root.children[0]?.id).not.toBe(source.document.root.children[0]?.id);

    const nextCopy = duplicateProjectPage([copied], project.id, source.id)[0]!;
    expect(nextCopy.pages[3]?.name).toBe("About copy 2");
    expect(nextCopy.pages[3]?.path).toBe("/about-copy-2");
  });

  it("switches selection and prevents deleting the last remaining page", () => {
    const project = createBlankProject("Site");
    const withAbout = createProjectPage([project], project.id, "About");
    const about = withAbout[0]!.pages[1]!;
    const selectedHome = setActiveProjectPage(withAbout, project.id, project.pages[0]!.id)[0]!;
    expect(selectedHome.activePageId).toBe(project.pages[0]!.id);

    const afterDelete = deleteProjectPage(withAbout, project.id, about.id)[0]!;
    expect(afterDelete.pages).toHaveLength(1);
    expect(afterDelete.activePageId).toBe(project.pages[0]!.id);
    expect(deleteProjectPage([project], project.id, project.pages[0]!.id)[0]?.pages).toHaveLength(1);
  });

  it("normalizes unsafe theme values loaded from local storage", () => {
    const storage = new MemoryStorage();
    const project = createBlankProject("Local site");
    project.theme.accent = "url(javascript:alert(1))";
    project.theme.fontSans = "Inter; background:url(evil)";
    project.theme.radius = 999;
    saveProjectCollection(storage, [project]);

    const result = loadProjectCollection(storage, createPage("Starter"), defaultTheme);
    const loaded = result.projects[0]!;

    expect(loaded.theme.accent).toBe(defaultTheme.accent);
    expect(loaded.theme.fontSans).toBe(defaultTheme.fontSans);
    expect(loaded.theme.radius).toBe(48);
  });

  it("round-trips a project collection after reload", () => {
    const storage = new MemoryStorage();
    const project = createBlankProject("Persistent site");
    expect(saveProjectCollection(storage, [project])).toBe(true);

    const result = loadProjectCollection(storage, createPage("Unused starter"), defaultTheme);

    expect(result.persistenceAvailable).toBe(true);
    expect(result.projects[0]?.id).toBe(project.id);
    expect(result.projects[0]?.pages[0]?.document.meta.title).toBe("Persistent site");
  });
});
