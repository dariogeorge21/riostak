import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getPublishedVideos } from "@/app/actions/videoActions";
import { ArrowDownwardIcon, ArrowForwardIcon } from "@/components/Icons";
import VideoCatalogSection from "@/components/videos/VideoCatalogSection";

export const metadata: Metadata = {
  title: "Videos — RIOSTAK | Lectures, Somatic Praxis & Symposiums",
  description:
    "Watch RIOSTAK's curated lectures, somatic praxis demonstrations, and international symposium recordings.",
};

async function VideoList() {
  const videos = await getPublishedVideos();
  return <VideoCatalogSection videos={videos} />;
}

function VideoCatalogSkeleton() {
  return (
    <div className="flex flex-col gap-space-lg py-space-lg animate-pulse">
      <div className="aspect-video w-full rounded-xs bg-primary/10" />
      <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-3">
        <div className="h-56 rounded-xs bg-primary/5" />
        <div className="h-56 rounded-xs bg-primary/5" />
        <div className="h-56 rounded-xs bg-primary/5" />
      </div>
    </div>
  );
}

export default function VideosPage() {
  return (
    <main className="flex min-h-screen w-full flex-col justify-between bg-cream pt-20 text-primary">
      <div className="mx-auto flex w-full max-w-screen-2xl flex-1 flex-col px-margin py-space-2xl lg:px-margin-desktop lg:py-space-3xl">
        {/* Status bar */}
        <div className="flex flex-wrap items-center justify-between gap-space-sm border-b border-primary/10 pb-space-lg">
          <div className="flex items-center gap-space-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-secondary" />
            </span>
            <p className="font-display text-label-xs font-bold uppercase tracking-[0.2em] text-secondary">
              Videos // Open Screening Archive
            </p>
          </div>
          <p className="font-display text-label-xs uppercase tracking-widest text-on-surface-variant">
            Lectures • Somatic Praxis • Symposiums
          </p>
        </div>

        {/* Hero */}
        <section aria-labelledby="videos-hero-heading" className="py-space-xl lg:py-space-2xl">
          <div className="flex flex-col justify-between gap-space-lg lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="mb-space-xs font-display text-label-xs font-bold uppercase tracking-[0.25em] text-on-surface-variant">
                Audiovisual Repository
              </p>
              <h1
                className="font-display text-headline-xl-mobile uppercase leading-[0.92] tracking-tight text-primary sm:text-headline-lg lg:text-headline-xl"
                id="videos-hero-heading"
              >
                Videos
              </h1>
              <p className="mt-space-md max-w-2xl text-body-lg text-on-surface-variant">
                Recorded faculty seminars, guided somatic protocols, and keynote dialogues from our
                global research desks. Select any recording below to screen it directly in the stage.
              </p>
            </div>

            <div className="shrink-0">
              <Link
                className="group inline-flex min-h-12 items-center gap-space-xs rounded-full border border-primary/20 px-6 font-display text-label-md font-semibold uppercase tracking-wider text-primary transition-all duration-200 hover:border-primary hover:bg-primary/5"
                href="/manage"
              >
                <span>Curator Console</span>
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-200 group-hover:translate-x-1 group-hover:bg-primary group-hover:text-cream"
                >
                  <ArrowForwardIcon className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Screening Stage & Archive */}
        <section aria-label="Video library" className="pt-space-sm">
          <Suspense fallback={<VideoCatalogSkeleton />}>
            <VideoList />
          </Suspense>
        </section>
      </div>

      {/* Baseline Ticker */}
      <div className="w-full border-t border-primary/15">
        <div className="w-full px-margin py-space-lg lg:px-margin-desktop">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-space-sm font-display text-label-xs uppercase tracking-[0.25em] text-on-surface-variant">
              <ArrowDownwardIcon className="h-4 w-4 text-secondary" />
              <span>Audiovisual Screening Portal Active</span>
            </p>
            <span className="hidden font-display text-label-xs font-bold uppercase tracking-wider text-primary md:inline">
              {"// 2026 OPEN ARCHIVE"}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
