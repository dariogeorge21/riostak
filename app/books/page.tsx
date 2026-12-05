import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getPublishedBooks } from "@/app/actions/bookActions";
import BookCatalogSection from "@/components/books/BookCatalogSection";
import { ArrowDownwardIcon, ArrowForwardIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Books — RIOSTAK | Institute Editions & Foundational Library",
  description:
    "Explore RIOSTAK's published volumes, foundational texts, and annotated scholarly library.",
};

async function BookList() {
  const books = await getPublishedBooks();
  return <BookCatalogSection books={books} />;
}

function BookCatalogSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-gutter py-space-lg md:grid-cols-2 lg:grid-cols-3 animate-pulse">
      <div className="h-96 rounded-xs bg-primary/5" />
      <div className="h-96 rounded-xs bg-primary/5" />
      <div className="h-96 rounded-xs bg-primary/5" />
    </div>
  );
}

export default function BooksPage() {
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
              Books // Curated Library &amp; Press
            </p>
          </div>
          <p className="font-display text-label-xs uppercase tracking-widest text-on-surface-variant">
            Institute Editions • Foundational Texts
          </p>
        </div>

        {/* Hero */}
        <section aria-labelledby="books-hero-heading" className="py-space-xl lg:py-space-2xl">
          <div className="flex flex-col justify-between gap-space-lg lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="mb-space-xs font-display text-label-xs font-bold uppercase tracking-[0.25em] text-on-surface-variant">
                Bibliographic Catalogue
              </p>
              <h1
                className="font-display text-headline-xl-mobile uppercase leading-[0.92] tracking-tight text-primary sm:text-headline-lg lg:text-headline-xl"
                id="books-hero-heading"
              >
                Books
              </h1>
              <p className="mt-space-md max-w-2xl text-body-lg text-on-surface-variant">
                Full-length volumes, institute editions, and foundational reading curated by the
                RIOSTAK fellowship. Inspect any volume to view its synopsis, key themes, and
                bibliographic details.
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

        {/* Library Catalogue */}
        <section aria-label="Books catalogue" className="pt-space-sm">
          <Suspense fallback={<BookCatalogSkeleton />}>
            <BookList />
          </Suspense>
        </section>
      </div>

      {/* Baseline Ticker */}
      <div className="w-full border-t border-primary/15">
        <div className="w-full px-margin py-space-lg lg:px-margin-desktop">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-space-sm font-display text-label-xs uppercase tracking-[0.25em] text-on-surface-variant">
              <ArrowDownwardIcon className="h-4 w-4 text-secondary" />
              <span>Bibliographic Catalogue Active</span>
            </p>
            <span className="hidden font-display text-label-xs font-bold uppercase tracking-wider text-primary md:inline">
              {"// 2026 RIOSTAK PRESS"}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
