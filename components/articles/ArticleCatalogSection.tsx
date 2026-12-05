"use client";

import { useEffect, useState } from "react";
import type { ArticleItem } from "@/app/actions/articleActions";
import { ArrowForwardIcon, VerifiedIcon } from "@/components/Icons";
import MarkdownRenderer, {
  type ReaderFontMode,
  type ReaderSizeMode,
} from "@/components/shared/MarkdownRenderer";
import {
  extractToc,
  getMarkdownStats,
  parseMarkdownBlocks,
  stripInlineMarkdown,
} from "@/utils/markdown";

interface ArticleCatalogSectionProps {
  articles: readonly ArticleItem[];
}

export default function ArticleCatalogSection({ articles: initialArticles }: ArticleCatalogSectionProps) {
  const [articles, setArticles] = useState<readonly ArticleItem[]>(initialArticles);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeReadingId, setActiveReadingId] = useState<string | null>(null);
  const [readerFont, setReaderFont] = useState<ReaderFontMode>("serif");
  const [readerSize, setReaderSize] = useState<ReaderSizeMode>("md");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const syncArticles = async () => {
      try {
        const res = await fetch("/api/articles", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { items?: ArticleItem[] };
        if (active && Array.isArray(json.items)) {
          setArticles(json.items);
        }
      } catch {
        // Keep server-rendered DB state if client refresh fails
      }
    };
    syncArticles();
    return () => {
      active = false;
    };
  }, []);

  const categories = ["All", ...Array.from(new Set(articles.map((a) => a.category)))];

  const filteredArticles = articles.filter((article) => {
    const matchesCategory =
      selectedCategory === "All" || article.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.excerpt.toLowerCase().includes(q) ||
      article.author_name.toLowerCase().includes(q) ||
      article.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  useEffect(() => {
    if (!activeReadingId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveReadingId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeReadingId]);

  const handleCopyCitation = (article: ArticleItem) => {
    const citation = `${article.author_name} (2026). "${article.title}". RIOSTAK ${article.category}, ${article.index_code}.`;
    navigator.clipboard?.writeText(citation);
    setCopiedId(article.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === article.id ? null : prev));
    }, 2500);
  };

  if (articles.length === 0) {
    return (
      <div className="border border-primary/15 bg-surface-container-lowest p-space-2xl text-center">
        <p className="font-display text-label-xs font-bold uppercase tracking-widest text-secondary">
          Editorial Desk In Curation
        </p>
        <p className="mt-space-sm font-display text-title-md uppercase text-primary">
          No Published Articles Available
        </p>
        <p className="mx-auto mt-space-xs max-w-md text-body-sm text-on-surface-variant">
          New research briefs and essays are currently undergoing editorial review.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Category Filter & Search */}
      <div className="mb-space-xl flex flex-col justify-between gap-space-md border-b border-primary/15 pb-space-md md:flex-row md:items-center">
        <div
          aria-label="Article category filter"
          className="flex flex-wrap items-center gap-2"
          role="tablist"
        >
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                aria-selected={isActive}
                className={`min-h-10 rounded-full px-4 py-1.5 font-display text-label-xs uppercase tracking-wider transition-all ${
                  isActive
                    ? "bg-primary text-cream shadow-xs"
                    : "bg-surface-container text-on-surface-variant hover:bg-surface-variant hover:text-primary"
                }`}
                onClick={() => setSelectedCategory(category)}
                role="tab"
                type="button"
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-space-md">
          <div className="relative flex-1 md:w-64">
            <label className="sr-only" htmlFor="article-search">
              Search articles
            </label>
            <input
              className="min-h-10 w-full rounded-full border border-primary/20 bg-surface-container-lowest px-4 py-1.5 text-body-sm text-primary placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              id="article-search"
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, authors..."
              type="search"
              value={searchQuery}
            />
          </div>
          <p className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
            {filteredArticles.length} / {articles.length}
          </p>
        </div>
      </div>

      {/* Articles List */}
      {filteredArticles.length === 0 ? (
        <div className="border border-primary/15 bg-surface-container-low p-space-xl text-center">
          <p className="font-display text-title-md uppercase text-primary">
            No Matching Articles Found
          </p>
          <p className="mt-space-xs text-body-sm text-on-surface-variant">
            Try clearing your search query or switching back to all categories.
          </p>
          <button
            className="mt-space-md inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-5 font-display text-label-xs uppercase tracking-wider text-cream transition-colors hover:bg-secondary"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
            }}
            type="button"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-primary/15 border-y border-primary/15">
          {filteredArticles.map((article) => {
            const isReading = activeReadingId === article.id;
            const drawerId = `article-drawer-${article.id}`;
            const blocks = parseMarkdownBlocks(article.content);
            const toc = extractToc(blocks);
            const stats = getMarkdownStats(article.content);

            return (
              <article
                key={article.id}
                className="scroll-mt-24 py-space-xl transition-colors hover:bg-cream/20"
                id={`article-${article.slug}`}
              >
                <div className="grid grid-cols-1 items-start gap-gutter-desktop lg:grid-cols-12 xl:gap-16">
                  {/* Column A: Article Metadata */}
                  <div className="flex flex-col lg:col-span-4">
                    <div className="mb-space-sm flex items-center gap-space-sm">
                      <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2 font-mono text-[11px] font-bold text-cream">
                        {article.index_code}
                      </span>
                      <span className="font-display text-label-xs font-bold uppercase tracking-[0.2em] text-secondary">
                        {article.category}
                      </span>
                    </div>

                    <h2 className="font-display text-headline-sm uppercase leading-tight text-primary sm:text-headline-md">
                      {article.title}
                    </h2>

                    <div className="mt-space-md flex flex-col border-t border-primary/10 pt-space-sm">
                      <span className="font-display text-label-xs font-semibold uppercase tracking-wider text-primary">
                        {article.author_name}
                      </span>
                      <span className="text-[12px] text-on-surface-variant">
                        {article.author_title || "Fellowship Contributor"}
                      </span>
                      <div className="mt-2 flex flex-wrap items-center gap-space-sm text-[11px] text-on-surface-variant">
                        <span className="font-mono">{article.reading_time || stats.readingTime}</span>
                        <span>•</span>
                        <span className="font-mono">{stats.words} words</span>
                        <span>•</span>
                        <span>
                          {article.published_at
                            ? new Date(article.published_at).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })
                            : "2026"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Column B: Excerpt & Reader Trigger */}
                  <div className="flex flex-col justify-between bg-surface-container-low p-space-lg sm:p-space-xl lg:col-span-8">
                    <div>
                      <p className="font-serif text-xl font-light italic leading-relaxed text-primary lg:text-2xl">
                        &ldquo;{stripInlineMarkdown(article.excerpt)}&rdquo;
                      </p>

                      {toc.length > 0 ? (
                        <div className="mt-space-md flex flex-wrap items-center gap-1.5 border-t border-primary/8 pt-space-sm">
                          <span className="mr-1 font-display text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                            Sections:
                          </span>
                          {toc.slice(0, 4).map((item) => (
                            <span
                              key={item.id}
                              className="rounded-full bg-cream px-2.5 py-0.5 font-display text-[10px] uppercase tracking-wider text-primary"
                            >
                              {item.text}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-space-lg flex flex-wrap items-center justify-between gap-space-md border-t border-primary/10 pt-space-md">
                      <span className="inline-flex items-center gap-1.5 font-display text-label-xs uppercase tracking-widest text-secondary">
                        <VerifiedIcon className="h-4 w-4" />
                        Editorial Publication
                      </span>

                      <button
                        aria-controls={drawerId}
                        aria-expanded={isReading}
                        className={`group inline-flex min-h-11 items-center justify-center gap-space-xs rounded-full px-6 font-display text-label-md font-semibold uppercase tracking-wider transition-all duration-200 active:scale-[0.98] ${
                          isReading
                            ? "bg-secondary text-on-secondary hover:bg-primary hover:text-cream"
                            : "bg-primary text-cream shadow-xs hover:bg-secondary hover:text-on-secondary"
                        }`}
                        onClick={() =>
                          setActiveReadingId((prev) => (prev === article.id ? null : article.id))
                        }
                        type="button"
                      >
                        <span>{isReading ? "Close Reader" : "Read Article"}</span>
                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 items-center justify-center rounded-full bg-cream/15 text-cream transition-transform duration-300 ${
                            isReading ? "rotate-90" : "group-hover:translate-x-1"
                          }`}
                        >
                          <ArrowForwardIcon className="h-3 w-3" />
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Inline Reader Drawer (smooth open & close transition) */}
                <div
                  aria-hidden={!isReading}
                  className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${
                    isReading
                      ? "mt-space-xl grid-rows-[1fr] opacity-100"
                      : "pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
                  }`}
                  id={drawerId}
                >
                  <div className="overflow-hidden">
                    <div
                      className={`border-l-4 border-gold bg-surface-container-lowest p-space-lg shadow-lg ring-1 ring-primary/10 transition-transform duration-300 ease-out sm:p-space-xl lg:p-space-2xl ${
                        isReading ? "translate-y-0" : "-translate-y-2"
                      }`}
                    >
                      {/* Reader Console Bar */}
                      <div className="mb-space-xl flex flex-wrap items-center justify-between gap-space-md border-b border-primary/12 pb-space-md">
                        <div className="flex items-center gap-space-sm">
                          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
                          <p className="font-display text-label-xs font-bold uppercase tracking-[0.22em] text-primary">
                            {article.index_code} — {article.title}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <div
                            aria-label="Reading typeface"
                            className="inline-flex items-center rounded-full border border-primary/15 bg-cream/60 p-0.5"
                            role="group"
                          >
                            <button
                              className={`rounded-full px-2.5 py-0.5 font-serif text-xs italic transition-colors ${
                                readerFont === "serif"
                                  ? "bg-primary text-cream"
                                  : "text-on-surface-variant hover:text-primary"
                              }`}
                              onClick={() => setReaderFont("serif")}
                              type="button"
                            >
                              Serif
                            </button>
                            <button
                              className={`rounded-full px-2.5 py-0.5 font-sans text-[11px] font-medium transition-colors ${
                                readerFont === "sans"
                                  ? "bg-primary text-cream"
                                  : "text-on-surface-variant hover:text-primary"
                              }`}
                              onClick={() => setReaderFont("sans")}
                              type="button"
                            >
                              Sans
                            </button>
                          </div>

                          <div
                            aria-label="Reading font size"
                            className="inline-flex items-center rounded-full border border-primary/15 bg-cream/60 p-0.5"
                            role="group"
                          >
                            {(
                              [
                                { id: "sm", label: "A-" },
                                { id: "md", label: "A" },
                                { id: "lg", label: "A+" },
                              ] as const
                            ).map((sz) => (
                              <button
                                key={sz.id}
                                className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold transition-colors ${
                                  readerSize === sz.id
                                    ? "bg-primary text-cream"
                                    : "text-on-surface-variant hover:text-primary"
                                }`}
                                onClick={() => setReaderSize(sz.id)}
                                type="button"
                              >
                                {sz.label}
                              </button>
                            ))}
                          </div>

                          <button
                            className="font-display text-label-xs uppercase tracking-widest text-on-surface-variant underline-offset-4 hover:text-primary hover:underline"
                            onClick={() => setActiveReadingId(null)}
                            type="button"
                          >
                            Dismiss [ESC]
                          </button>
                        </div>
                      </div>

                      {/* Body Layout */}
                      <div className="grid grid-cols-1 gap-gutter-desktop lg:grid-cols-12">
                        {toc.length >= 2 ? (
                          <aside className="lg:col-span-3">
                            <div className="sticky top-28 rounded-xs border border-primary/10 bg-cream/45 p-4">
                              <p className="mb-3 font-display text-label-xs font-bold uppercase tracking-[0.2em] text-secondary">
                                Outline
                              </p>
                              <ul className="space-y-2 border-l border-primary/15 pl-3">
                                {toc.map((heading) => (
                                  <li
                                    key={heading.id}
                                    className={heading.level >= 3 ? "pl-2.5" : ""}
                                  >
                                    <a
                                      className="block font-display text-xs uppercase tracking-wider text-on-surface-variant transition-colors hover:text-primary"
                                      href={`#${article.id}-${heading.id}`}
                                    >
                                      {heading.text}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </aside>
                        ) : null}

                        <div className={toc.length >= 2 ? "lg:col-span-9" : "lg:col-span-12"}>
                          <MarkdownRenderer
                            content={article.content}
                            fontMode={readerFont}
                            idPrefix={article.id}
                            sizeMode={readerSize}
                          />
                        </div>
                      </div>

                      {/* Citation Bar */}
                      <div className="mt-space-2xl flex flex-wrap items-center justify-between gap-space-md border-t border-primary/12 pt-space-md">
                        <p className="font-mono text-[11px] text-on-surface-variant">
                          Citation: {article.author_name} (2026). &ldquo;{article.title}&rdquo;.
                          RIOSTAK {article.category}, {article.index_code}.
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            className="inline-flex min-h-10 items-center justify-center rounded-full border border-primary/20 bg-cream/50 px-4 font-display text-label-xs uppercase tracking-wider text-primary transition-colors hover:border-primary hover:bg-cream"
                            onClick={() => handleCopyCitation(article)}
                            type="button"
                          >
                            {copiedId === article.id ? "✓ Citation Copied" : "Copy Citation"}
                          </button>
                          <button
                            className="inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-6 font-display text-label-xs uppercase tracking-wider text-cream transition-colors hover:bg-secondary hover:text-on-secondary"
                            onClick={() => setActiveReadingId(null)}
                            type="button"
                          >
                            Close Reader
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
