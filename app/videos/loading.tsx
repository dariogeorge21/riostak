export default function VideosLoading() {
  return (
    <main className="flex min-h-screen w-full flex-col bg-cream pt-20 text-primary">
      <div className="mx-auto flex w-full max-w-screen-2xl flex-1 flex-col gap-space-xl px-margin py-space-2xl lg:px-margin-desktop lg:py-space-3xl animate-pulse">
        <div className="h-6 w-48 rounded bg-primary/10" />
        <div className="h-14 w-72 rounded bg-primary/10" />
        <div className="aspect-video w-full rounded-xs bg-primary/10" />
        <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-3">
          <div className="h-56 rounded-xs bg-primary/5" />
          <div className="h-56 rounded-xs bg-primary/5" />
          <div className="h-56 rounded-xs bg-primary/5" />
        </div>
      </div>
    </main>
  );
}
