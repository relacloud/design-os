interface PageProps {
  children?: unknown;
}

export default function Page(_props: PageProps) {
  return (
    <main className="min-h-screen bg-bg-0 text-text-0">
      <Slot />
    </main>
  );
}
