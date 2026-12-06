export default function CoursesLoading() {
  return (
    <main className="flex min-h-screen w-full flex-col bg-cream pt-20 text-primary">
      <div className="mx-auto flex w-full max-w-screen-2xl flex-1 flex-col gap-space-xl px-margin py-space-2xl lg:px-margin-desktop lg:py-space-3xl animate-pulse">
        <div className="h-6 w-56 rounded bg-primary/10" />
        <div className="grid grid-cols-1 gap-gutter-desktop lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="h-14 w-3/4 rounded bg-primary/10" />
            <div className="h-24 w-full rounded bg-primary/5" />
          </div>
          <div className="h-64 rounded-xs bg-primary/5 lg:col-span-4" />
        </div>
        <div className="h-72 w-full rounded-xs bg-primary/5" />
        <div className="h-72 w-full rounded-xs bg-primary/5" />
      </div>
    </main>
  );
}
