import { useMemo, useState } from "react";
import { ArrowUpRight, Clock3, Copy, FilePlus2, Globe2, LayoutTemplate, MoreHorizontal, Pencil, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import type { OpenPageProject, ProjectStatus } from "./project-store";

export interface DashboardProps {
  projects: OpenPageProject[];
  storageWarning?: string;
  onOpen(project: OpenPageProject): void;
  onCreateBlank(): void;
  onCreateTemplate(): void;
  onRename(project: OpenPageProject): void;
  onDuplicate(project: OpenPageProject): void;
  onDelete(project: OpenPageProject): void;
}

type ProjectFilter = "all" | ProjectStatus;

function formatUpdatedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Updated recently";
  const diff = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "Updated just now";
  if (minutes < 60) return `Updated ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Updated ${hours}h ago`;
  return `Updated ${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}

function pageHeading(project: OpenPageProject): string {
  const page = project.pages.find((candidate) => candidate.id === project.activePageId) ?? project.pages[0];
  const hero = page?.document.root.children.find((node) => node.type === "hero");
  const props = hero?.props;
  const headline = props && (typeof props.headline === "string" ? props.headline : typeof props.title === "string" ? props.title : undefined);
  return headline || page?.document.meta.title || project.name;
}

function ProjectCard({ project, onOpen, onRename, onDuplicate, onDelete }: {
  project: OpenPageProject;
  onOpen(): void;
  onRename(): void;
  onDuplicate(): void;
  onDelete(): void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const page = project.pages.find((candidate) => candidate.id === project.activePageId) ?? project.pages[0];
  const blockCount = page?.document.root.children.length ?? 0;
  const heading = pageHeading(project);

  return (
    <article className="group overflow-hidden rounded-2xl border border-border-default bg-bg-1 transition duration-200 hover:-translate-y-0.5 hover:border-border-hover hover:shadow-xl hover:shadow-black/20">
      <button type="button" onClick={onOpen} className="block w-full text-left" aria-label={`Open ${project.name} in the DesignOS editor`}>
        <div className="relative aspect-[16/9] overflow-hidden border-b border-border-subtle" style={{ background: `linear-gradient(145deg, ${project.theme.bg1}, ${project.theme.bg0})` }}>
          <div className="absolute inset-0 opacity-40" style={{ background: `radial-gradient(ellipse at 85% 15%, ${project.theme.accent}55, transparent 45%)` }} />
          <div className="absolute left-4 right-4 top-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5 rounded-md border border-white/10 bg-black/20 px-2 py-1 text-[10px] font-semibold tracking-wide text-white/80"><Globe2 size={11} /> OPENPAGE</span>
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: project.theme.accent }} />
          </div>
          <div className="absolute inset-x-5 bottom-5">
            <div className="mb-2 flex gap-1.5 opacity-45"><span className="h-1 w-7 rounded-full bg-white" /><span className="h-1 w-4 rounded-full bg-white" /><span className="h-1 w-5 rounded-full bg-white" /></div>
            <h3 className="line-clamp-2 max-w-[90%] text-lg font-semibold leading-tight tracking-tight" style={{ color: project.theme.text0, fontFamily: `"${project.theme.fontDisplay}", sans-serif` }}>{heading}</h3>
            <div className="mt-3 h-1 w-14 rounded-full" style={{ backgroundColor: project.theme.accent }} />
            <div className="mt-4 flex gap-1.5 opacity-30"><span className="h-1 w-16 rounded-full bg-current" style={{ color: project.theme.text1 }} /><span className="h-1 w-9 rounded-full bg-current" style={{ color: project.theme.text1 }} /></div>
          </div>
          <div className="absolute bottom-3 right-3 rounded-full border border-white/10 bg-black/20 p-1.5 text-white/50 opacity-0 transition group-hover:opacity-100"><ArrowUpRight size={14} /></div>
        </div>
      </button>
      <div className="flex items-start justify-between gap-3 p-4">
        <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-semibold text-text-0 transition group-hover:text-white">{project.name}</span>
          <span className="mt-1 flex items-center gap-1.5 text-xs text-text-2"><Clock3 size={12} />{formatUpdatedAt(project.updatedAt)}</span>
        </button>
        <div className="relative flex shrink-0 items-center gap-2">
          <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${project.status === "published" ? "border-green/30 bg-green/10 text-green" : "border-white/10 bg-bg-2 text-text-2"}`}>
            {project.status === "published" ? "Published" : "Draft"}
          </span>
          <button type="button" aria-label={`More actions for ${project.name}`} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="rounded-lg p-1.5 text-text-2 transition hover:bg-bg-3 hover:text-text-0"><MoreHorizontal size={16} /></button>
          {menuOpen && <>
            <button type="button" aria-label="Close project actions" className="fixed inset-0 z-10 cursor-default" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-9 z-20 w-40 overflow-hidden rounded-xl border border-border-default bg-bg-2 p-1 shadow-2xl shadow-black/40">
              <button type="button" onClick={() => { setMenuOpen(false); onRename(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-text-1 hover:bg-bg-3 hover:text-text-0"><Pencil size={13} /> Rename</button>
              <button type="button" onClick={() => { setMenuOpen(false); onDuplicate(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-text-1 hover:bg-bg-3 hover:text-text-0"><Copy size={13} /> Duplicate</button>
              <div className="my-1 border-t border-border-subtle" />
              <button type="button" onClick={() => { setMenuOpen(false); onDelete(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-red-400 hover:bg-red-500/10"><Trash2 size={13} /> Delete</button>
            </div>
          </>}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-border-subtle px-4 py-3 text-[11px] text-text-2">
        <span>{project.pages.length} {project.pages.length === 1 ? "page" : "pages"} · {blockCount} {blockCount === 1 ? "section" : "sections"}</span>
        <span className="truncate">{page?.path || "/"}</span>
      </div>
    </article>
  );
}

export function OpenPageDashboard({ projects, storageWarning, onOpen, onCreateBlank, onCreateTemplate, onRename, onDuplicate, onDelete }: DashboardProps) {
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [query, setQuery] = useState("");
  const visibleProjects = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return projects
      .filter((project) => filter === "all" || project.status === filter)
      .filter((project) => !normalized || project.name.toLocaleLowerCase().includes(normalized))
      .slice()
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [filter, projects, query]);
  const draftCount = projects.filter((project) => project.status === "draft").length;
  const publishedCount = projects.filter((project) => project.status === "published").length;

  return (
    <div className="h-screen overflow-y-auto bg-bg-0 text-text-0">
      <header className="sticky top-0 z-30 border-b border-border-subtle bg-bg-0/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-green text-bg-0 shadow-lg shadow-green/15"><span className="font-display text-lg font-bold leading-none">O</span></div>
            <div className="leading-tight"><div className="font-display text-[15px] font-semibold tracking-tight">OpenPage</div><div className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-text-2">Site studio</div></div>
            <span className="ml-2 hidden h-6 items-center rounded-md border border-border-default bg-bg-1 px-2 text-[10px] text-text-2 sm:inline-flex">Powered by DesignOS</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border-default bg-bg-1 px-3 py-1.5 text-[11px] text-text-2"><span className="h-1.5 w-1.5 rounded-full bg-green" /> Local demo</div>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        {storageWarning && <div role="status" className="mb-6 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-xs leading-relaxed text-amber-100/80">{storageWarning}</div>}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-green/20 bg-green/[0.07] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-green"><Sparkles size={12} /> Your workspace</div>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Good design starts here.</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-2">Create a site, manage its pages and shared design, then edit one page at a time in DesignOS.</p>
          </div>
          <button type="button" onClick={onCreateBlank} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-green px-4 text-sm font-semibold text-bg-0 shadow-lg shadow-green/10 transition hover:-translate-y-0.5 hover:bg-green/90"><Plus size={17} /> New site</button>
        </section>

        <section aria-label="Create a site" className="mt-8 grid gap-3 md:grid-cols-2">
          <button type="button" onClick={onCreateBlank} className="group flex min-h-[118px] items-center gap-4 rounded-2xl border border-border-default bg-bg-1 p-5 text-left transition hover:border-green/40 hover:bg-bg-2">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border-default bg-bg-3 text-text-1 transition group-hover:border-green/30 group-hover:text-green"><FilePlus2 size={20} /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">Start from scratch</span><span className="mt-1 block text-xs leading-relaxed text-text-2">A clean, blank page. Add sections from the editor.</span></span>
            <ArrowUpRight size={16} className="text-text-3 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-green" />
          </button>
          <button type="button" onClick={onCreateTemplate} className="group flex min-h-[118px] items-center gap-4 rounded-2xl border border-border-default bg-bg-1 p-5 text-left transition hover:border-green/40 hover:bg-bg-2">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border-default bg-bg-3 text-text-1 transition group-hover:border-green/30 group-hover:text-green"><LayoutTemplate size={20} /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">Use the OpenPage starter</span><span className="mt-1 block text-xs leading-relaxed text-text-2">Start with three ready-to-edit pages and one shared theme.</span></span>
            <ArrowUpRight size={16} className="text-text-3 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-green" />
          </button>
        </section>

        <section className="mt-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-3"><h2 className="font-display text-xl font-semibold tracking-tight">Your sites</h2><span className="rounded-full border border-border-default bg-bg-1 px-2 py-0.5 text-[10px] text-text-2">{projects.length}</span></div>
              <p className="mt-1 text-xs text-text-2">{draftCount} drafts · {publishedCount} published</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="relative block sm:w-56"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-3" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sites…" aria-label="Search sites" className="h-9 w-full rounded-lg border border-border-default bg-bg-1 pl-9 pr-3 text-xs text-text-0 outline-none placeholder:text-text-3 focus:border-green/40" /></label>
              <div className="flex items-center rounded-lg border border-border-default bg-bg-1 p-1" aria-label="Filter sites">
                {(["all", "draft", "published"] as const).map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className={`rounded-md px-2.5 py-1.5 text-[11px] capitalize transition ${filter === item ? "bg-bg-3 text-text-0" : "text-text-2 hover:text-text-0"}`}>{item === "all" ? "All" : item === "draft" ? "Drafts" : "Published"}</button>)}
              </div>
            </div>
          </div>

          {visibleProjects.length > 0 ? <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project) => <ProjectCard key={project.id} project={project} onOpen={() => onOpen(project)} onRename={() => onRename(project)} onDuplicate={() => onDuplicate(project)} onDelete={() => onDelete(project)} />)}
          </div> : <div className="mt-5 rounded-2xl border border-dashed border-border-default bg-bg-1/50 px-6 py-14 text-center">
            <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-border-default bg-bg-2 text-text-2">{query ? <Search size={18} /> : <Globe2 size={18} />}</div>
            <h3 className="mt-4 text-sm font-semibold">{query ? "No sites match your search" : filter === "published" ? "No published sites yet" : "Your workspace is clear"}</h3>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-text-2">{query ? "Try another name or clear the search." : filter === "published" ? "This local demo saves page snapshots only; connect a site deployment provider before marking a site as published." : "Create a blank site or start from the OpenPage starter template."}</p>
            {!query && filter !== "published" && <button type="button" onClick={onCreateBlank} className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-border-default bg-bg-2 px-3 text-xs font-semibold hover:bg-bg-3"><Plus size={14} /> Create your first site</button>}
          </div>}
        </section>

        <footer className="mt-14 flex flex-col justify-between gap-2 border-t border-border-subtle pt-5 text-[11px] text-text-3 sm:flex-row sm:items-center"><span>OpenPage dashboard · DesignOS editor</span><span>Projects are stored in this browser only. No account sync or deployment is connected.</span></footer>
      </main>
    </div>
  );
}
