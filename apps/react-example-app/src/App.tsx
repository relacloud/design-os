import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import type { PageDocument } from "@designos/core";
import { Render } from "@designos/renderer-react";
import { openPageThemeVariables, type OpenPageRuntimeTheme } from "../../shared-designos/openpage-runtime";
import { reactComponents } from "./components";
import siteJson from "./generated/openpage/site.json";

type RuntimePage = { id: string; name: string; path: string; document: PageDocument };
type RuntimeSite = { name: string; theme: OpenPageRuntimeTheme; pages: RuntimePage[] };
const site = siteJson as RuntimeSite;

function normalizePath(path: string) {
  const normalized = `/${path.split("/").filter(Boolean).join("/")}`;
  return normalized === "/" ? normalized : normalized.replace(/\/$/, "");
}

export default function App() {
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname));
  const currentPage = site.pages.find((page) => normalizePath(page.path) === pathname) ?? site.pages[0]!;
  const themeStyle = openPageThemeVariables(site.theme) as CSSProperties;

  useEffect(() => {
    const handlePopState = () => setPathname(normalizePath(window.location.pathname));
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    document.title = currentPage.document.meta.title || `${site.name} — ${currentPage.name}`;
  }, [currentPage]);

  const navigate = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const nextPath = normalizePath(path);
    if (nextPath === pathname) return;
    window.history.pushState(null, "", path);
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen" style={themeStyle}>
      <header className="example-ribbon">
        <div>
          <strong className="example-ribbon-brand">{site.name}</strong>
          <span className="example-ribbon-title">React renderer</span>
        </div>
        <nav className="example-ribbon-pages" aria-label="Example site pages">
          {site.pages.map((page) => (
            <a
              key={page.id}
              href={page.path}
              aria-current={page.id === currentPage.id ? "page" : undefined}
              onClick={(event) => navigate(event, page.path)}
            >
              {page.name}
            </a>
          ))}
        </nav>
      </header>
      <main className="runtime-canvas">
        <Render data={currentPage.document} components={reactComponents} />
      </main>
    </div>
  );
}
