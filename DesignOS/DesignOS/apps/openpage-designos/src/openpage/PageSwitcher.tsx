import { useEffect, useState } from "react";
import { Check, ChevronDown, Copy, FilePlus2, Files, Pencil, Trash2 } from "lucide-react";
import type { OpenPageProjectPage } from "./project-store";

export interface PageSwitcherProps {
  projectName: string;
  pages: OpenPageProjectPage[];
  activePageId: string;
  onSelect(pageId: string): void;
  onCreate(): void;
  onRename(page: OpenPageProjectPage): void;
  onDuplicate(pageId: string): void;
  onDelete(pageId: string): void;
}

export function PageSwitcher({ projectName, pages, activePageId, onSelect, onCreate, onRename, onDuplicate, onDelete }: PageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const activePage = pages.find((page) => page.id === activePageId) ?? pages[0];

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  if (!activePage) return null;

  return <>
    <button
      type="button"
      aria-label={`Pages, current page ${activePage.name}`}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={() => setOpen((value) => !value)}
      className="fixed left-[224px] top-2 z-[2100] inline-flex h-9 w-[150px] items-center gap-2 rounded-lg border border-white/10 bg-[#111114]/95 px-2.5 text-left text-[11px] font-semibold text-white/80 shadow-lg backdrop-blur transition hover:border-white/20 hover:bg-[#202024] hover:text-white max-[360px]:left-[220px] max-[360px]:w-[96px]"
    >
      <Files size={14} className="shrink-0 text-green" />
      <span className="min-w-0 flex-1 truncate">{activePage.name}</span>
      <ChevronDown size={13} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
    </button>

    {open && <>
      <button type="button" aria-label="Close page manager" onClick={() => setOpen(false)} className="fixed inset-0 z-[2099] cursor-default bg-black/10" />
      <section role="dialog" aria-label={`Pages in ${projectName}`} className="fixed left-2 top-[52px] z-[2101] w-[calc(100vw-16px)] max-w-[320px] overflow-hidden rounded-xl border border-white/10 bg-[#151518] text-white shadow-2xl shadow-black/50 sm:left-[224px] sm:w-72 sm:max-w-none">
        <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-3">
          <div className="min-w-0">
            <h2 className="truncate text-xs font-semibold">Pages</h2>
            <p className="mt-0.5 truncate text-[10px] text-white/45">{projectName} · {pages.length} {pages.length === 1 ? "page" : "pages"}</p>
          </div>
          <button type="button" onClick={() => { setOpen(false); onCreate(); }} aria-label="Create a new page" className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-green/30 bg-green/10 px-2.5 text-[10px] font-semibold text-green hover:bg-green/15">
            <FilePlus2 size={13} /> New page
          </button>
        </div>
        <ul className="max-h-[min(52vh,360px)] overflow-y-auto p-1.5" aria-label="Site pages">
          {pages.map((page) => {
            const selected = page.id === activePageId;
            return <li key={page.id} className={`group flex items-center gap-1 rounded-lg px-1.5 py-1 ${selected ? "bg-green/10" : "hover:bg-white/[0.04]"}`}>
              <button type="button" onClick={() => { setOpen(false); if (!selected) onSelect(page.id); }} aria-current={selected ? "page" : undefined} aria-label={`Select page ${page.name}`} className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-2 text-left text-xs text-white/85 hover:text-white">
                {selected ? <Check size={13} className="shrink-0 text-green" /> : <span className="w-[13px] shrink-0" />}
                <span className="min-w-0 flex-1 truncate">{page.name}</span>
                <span className="shrink-0 text-[10px] text-white/35">{page.path}</span>
              </button>
              <div className="flex shrink-0 items-center gap-0.5 opacity-70 transition group-hover:opacity-100 focus-within:opacity-100">
                <button type="button" aria-label={`Rename page ${page.name}`} title="Rename page" onClick={() => { setOpen(false); onRename(page); }} className="grid h-7 w-7 place-items-center rounded-md text-white/55 hover:bg-white/10 hover:text-white"><Pencil size={12} /></button>
                <button type="button" aria-label={`Duplicate page ${page.name}`} title="Duplicate page" onClick={() => { setOpen(false); onDuplicate(page.id); }} className="grid h-7 w-7 place-items-center rounded-md text-white/55 hover:bg-white/10 hover:text-white"><Copy size={12} /></button>
                <button type="button" aria-label={`Delete page ${page.name}`} title={pages.length === 1 ? "A site must have at least one page" : "Delete page"} disabled={pages.length <= 1} onClick={() => { setOpen(false); onDelete(page.id); }} className="grid h-7 w-7 place-items-center rounded-md text-white/55 hover:bg-red-500/15 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 size={12} /></button>
              </div>
            </li>;
          })}
        </ul>
      </section>
    </>}
  </>;
}
