import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getPublishedArticles } from "@/app/actions/articleActions";
import ArticleCatalogSection from "@/components/articles/ArticleCatalogSection";
import { ArrowDownwardIcon, ArrowForwardIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Articles — RIOSTAK | Research Briefs, Essays & Commentary",
  description:
    "Read RIOSTAK's open-access research briefs, analytical essays, and field commentary from our academic fellowship.",
};

async function ArticleList() {
  const articles = await getPublishedArticles();
  return <ArticleCatalogSection articles={articles} />;
}

function ArticleCatalogSkeleton() {
  return (
    <div className="flex flex-col gap-space-md py-space-lg animate-pulse">
      <div className="h-10 w-72 rounded-full bg-primary/10" />
      <div className="h-40 w-full rounded-xs bg-primary/5" />
      <div className="h-40 w-full rounded-xs bg-primary/5" />
    </div>
  );
}

export default function ArticlesPage() {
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
              Articles // Open Editorial Journal
            </p>
          </div>
          <p className="font-display text-label-xs uppercase tracking-widest text-on-surface-variant">
            Research Briefs • Essays • Commentary
          </p>
        </div>

        {/* Hero */}
        <section aria-labelledby="articles-hero-heading" className="py-space-xl lg:py-space-2xl">
          <div className="flex flex-col justify-between gap-space-lg lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="mb-space-xs font-display text-label-xs font-bold uppercase tracking-[0.25em] text-on-surface-variant">
                Scholarly Publications
              </p>
              <h1
                className="font-display text-headline-xl-mobile uppercase leading-[0.92] tracking-tight text-primary sm:text-headline-lg lg:text-headline-xl"
                id="articles-hero-heading"
              >
                Articles
              </h1>
              <p className="mt-space-md max-w-2xl text-body-lg text-on-surface-variant">
                Long-form essays, peer-reviewed research briefs, and empirical observations. Open any
                article inline with adjustable typography and structured section navigation.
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

        {/* Article Index & Inline Reader */}
        <section aria-label="Articles index" className="pt-space-sm">
          <Suspense fallback={<ArticleCatalogSkeleton />}>
            <ArticleList />
          </Suspense>
        </section>
      </div>

      {/* Baseline Ticker */}
      <div className="w-full border-t border-primary/15">
        <div className="w-full px-margin py-space-lg lg:px-margin-desktop">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-space-sm font-display text-label-xs uppercase tracking-[0.25em] text-on-surface-variant">
              <ArrowDownwardIcon className="h-4 w-4 text-secondary" />
              <span>Editorial Reading Room Active</span>
            </p>
            <span className="hidden font-display text-label-xs font-bold uppercase tracking-wider text-primary md:inline">
              {"// 2026 OPEN ACCESS"}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
