interface PageProps { children?: unknown; }
export default function Page(_props: PageProps) {
  return <main className="page-shell"><Slot /></main>;
}
