"use client";

import { useEffect, useState } from "react";
import type { BookItem } from "@/app/actions/bookActions";
import { ArrowForwardIcon } from "@/components/Icons";

interface BookCatalogSectionProps {
  books: readonly BookItem[];
}

export default function BookCatalogSection({ books: initialBooks }: BookCatalogSectionProps) {
  const [books, setBooks] = useState<readonly BookItem[]>(initialBooks);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [lastBookId, setLastBookId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const syncBooks = async () => {
      try {
        const res = await fetch("/api/books", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { items?: BookItem[] };
        if (active && Array.isArray(json.items)) {
          setBooks(json.items);
        }
      } catch {
        // Keep server-rendered DB state if client refresh fails
      }
    };
    syncBooks();
    return () => {
      active = false;
    };
  }, []);

  const categories = ["All", ...Array.from(new Set(books.map((b) => b.category)))];

  const filteredBooks = books.filter((book) => {
    const matchesCategory =
      selectedCategory === "All" || book.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      book.title.toLowerCase().includes(q) ||
      book.subtitle.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      book.publisher.toLowerCase().includes(q) ||
      book.isbn.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const isDossierOpen = activeBookId !== null;
  const displayedBook =
    books.find((b) => b.id === (activeBookId ?? lastBookId)) || null;

  const handleToggleBook = (bookId: string) => {
    if (activeBookId === bookId) {
      setActiveBookId(null);
      return;
    }
    setLastBookId(bookId);
    setActiveBookId(bookId);
    window.requestAnimationFrame(() => {
      document.getElementById("book-dossier")?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  };

  useEffect(() => {
    if (!activeBookId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveBookId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeBookId]);

  const handleCopyCitation = (book: BookItem) => {
    const citation = `${book.author} (${book.publication_year}). ${book.title}${
      book.subtitle ? `: ${book.subtitle}` : ""
    }. ${book.publisher}.${book.isbn ? ` ISBN ${book.isbn}.` : ""}`;
    navigator.clipboard?.writeText(citation);
    setCopiedId(book.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === book.id ? null : prev));
    }, 2500);
  };

  if (books.length === 0) {
    return (
      <div className="border border-primary/15 bg-surface-container-lowest p-space-2xl text-center">
        <p className="font-display text-label-xs font-bold uppercase tracking-widest text-secondary">
          Catalogue In Preparation
        </p>
        <p className="mt-space-sm font-display text-title-md uppercase text-primary">
          No Published Books Available
        </p>
        <p className="mx-auto mt-space-xs max-w-md text-body-sm text-on-surface-variant">
          New volumes and foundational editions are currently being catalogued by RIOSTAK Press.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-space-2xl">
      {/* Shelf Filter & Search */}
      <div className="flex flex-col justify-between gap-space-md border-b border-primary/15 pb-space-md md:flex-row md:items-center">
        <div
          aria-label="Book category filter"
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
            <label className="sr-only" htmlFor="book-search">
              Search books
            </label>
            <input
              className="min-h-10 w-full rounded-full border border-primary/20 bg-surface-container-lowest px-4 py-1.5 text-body-sm text-primary placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              id="book-search"
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, authors, ISBN..."
              type="search"
              value={searchQuery}
            />
          </div>
          <p className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
            {filteredBooks.length} / {books.length}
          </p>
        </div>
      </div>

      {/* Selected Book Dossier Drawer (smooth open & close transition) */}
      <div
        aria-hidden={!isDossierOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isDossierOpen && displayedBook
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none -mt-space-2xl grid-rows-[0fr] opacity-0"
        }`}
        id="book-dossier"
      >
        <div className="overflow-hidden">
          {displayedBook ? (
            <section
              aria-labelledby="book-dossier-title"
              className={`border-l-4 border-gold bg-surface-container-lowest p-space-lg shadow-lg ring-1 ring-primary/10 transition-transform duration-300 ease-out sm:p-space-xl lg:p-space-2xl ${
                isDossierOpen ? "translate-y-0" : "-translate-y-2"
              }`}
              key={displayedBook.id}
            >
              <div className="mb-space-lg flex flex-wrap items-center justify-between gap-3 border-b border-primary/10 pb-space-md">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-primary px-2.5 py-0.5 font-mono text-[11px] font-bold text-cream">
                    {displayedBook.index_code}
                  </span>
                  <span className="font-display text-label-xs font-bold uppercase tracking-[0.2em] text-secondary">
                    {displayedBook.category}
                  </span>
                </div>
                <button
                  className="font-display text-label-xs uppercase tracking-widest text-on-surface-variant underline-offset-4 hover:text-primary hover:underline"
                  onClick={() => setActiveBookId(null)}
                  type="button"
                >
                  Close Dossier [ESC]
                </button>
              </div>

              <div className="grid grid-cols-1 gap-gutter-desktop lg:grid-cols-12">
                {/* Architectural Book Cover */}
                <div className="lg:col-span-4">
                  <div className="relative flex aspect-[3/4] w-full max-w-xs flex-col justify-between border-l-8 border-gold bg-primary p-space-lg text-cream shadow-md">
                    {displayedBook.cover_image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={`Cover of ${displayedBook.title}`}
                        className="absolute inset-0 h-full w-full object-cover"
                        src={displayedBook.cover_image}
                      />
                    ) : (
                      <>
                        <div className="flex items-center justify-between border-b border-cream/20 pb-3">
                          <span className="font-mono text-xs text-gold">{displayedBook.index_code}</span>
                          <span className="font-mono text-[10px] uppercase tracking-widest text-cream/70">
                            {displayedBook.publication_year}
                          </span>
                        </div>
                        <div>
                          <p className="font-display text-[10px] uppercase tracking-[0.22em] text-secondary-container">
                            {displayedBook.publisher}
                          </p>
                          <h3 className="mt-2 font-display text-headline-sm uppercase leading-tight text-cream">
                            {displayedBook.title}
                          </h3>
                          {displayedBook.subtitle ? (
                            <p className="mt-2 font-serif text-sm italic text-cream/80">
                              {displayedBook.subtitle}
                            </p>
                          ) : null}
                        </div>
                        <div className="border-t border-cream/20 pt-3">
                          <p className="font-display text-label-xs uppercase tracking-wider text-cream">
                            {displayedBook.author}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Synopsis, Metadata & Takeaways */}
                <div className="flex flex-col justify-between lg:col-span-8">
                  <div>
                    <h2
                      className="font-display text-headline-md uppercase leading-tight text-primary"
                      id="book-dossier-title"
                    >
                      {displayedBook.title}
                    </h2>
                    {displayedBook.subtitle ? (
                      <p className="mt-1 font-serif text-xl italic text-on-surface-variant">
                        {displayedBook.subtitle}
                      </p>
                    ) : null}

                    <div className="mt-space-md flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-primary/10 py-space-sm font-mono text-xs text-on-surface-variant">
                      <span>Author: {displayedBook.author}</span>
                      <span>Publisher: {displayedBook.publisher}</span>
                      <span>Year: {displayedBook.publication_year}</span>
                      <span>Pages: {displayedBook.page_count}</span>
                      {displayedBook.isbn ? <span>ISBN: {displayedBook.isbn}</span> : null}
                    </div>

                    <p className="mt-space-lg text-body-md leading-relaxed text-primary">
                      {displayedBook.synopsis}
                    </p>

                    {displayedBook.key_takeaways && displayedBook.key_takeaways.length > 0 ? (
                      <div className="mt-space-lg border-t border-primary/10 pt-space-md">
                        <p className="mb-space-xs font-display text-label-xs font-bold uppercase tracking-[0.18em] text-secondary">
                          Key Themes &amp; Contents
                        </p>
                        <ul className="space-y-1.5 text-body-sm text-on-surface-variant">
                          {displayedBook.key_takeaways.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-space-xl flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 pt-space-md">
                    <button
                      className="inline-flex min-h-10 items-center justify-center rounded-full border border-primary/20 bg-cream/60 px-4 font-display text-label-xs uppercase tracking-wider text-primary hover:border-primary hover:bg-cream"
                      onClick={() => handleCopyCitation(displayedBook)}
                      type="button"
                    >
                      {copiedId === displayedBook.id ? "✓ Citation Copied" : "Copy Citation"}
                    </button>

                    {displayedBook.external_url ? (
                      <a
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 font-display text-label-xs font-semibold uppercase tracking-wider text-cream transition-colors hover:bg-secondary hover:text-on-secondary"
                        href={displayedBook.external_url}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <span>Edition Details</span>
                        <ArrowForwardIcon className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </div>

      {/* Books Grid */}
      {filteredBooks.length === 0 ? (
        <div className="border border-primary/15 bg-surface-container-low p-space-xl text-center">
          <p className="font-display text-title-md uppercase text-primary">
            No Matching Books Found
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
        <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const isSelected = activeBookId === book.id;
            return (
              <article
                key={book.id}
                className={`group flex flex-col justify-between border p-space-lg transition-all duration-200 ${
                  isSelected
                    ? "border-primary bg-surface-container-low shadow-sm"
                    : "border-primary/12 bg-surface-container-lowest hover:border-primary/35 hover:bg-surface-container-low"
                }`}
              >
                <div>
                  {/* Cover Strip */}
                  <div className="mb-space-md flex items-center justify-between border-b border-primary/10 pb-space-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-secondary">
                        {book.index_code}
                      </span>
                      <span className="font-display text-[11px] uppercase tracking-wider text-on-surface-variant">
                        {book.category}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {book.publication_year} • {book.page_count}p
                    </span>
                  </div>

                  {/* Typographic Book Spine Block */}
                  <div className="mb-space-md flex min-h-36 flex-col justify-between border-l-4 border-gold bg-primary p-space-md text-cream">
                    <span className="font-display text-[10px] uppercase tracking-[0.2em] text-secondary-container">
                      {book.publisher}
                    </span>
                    <h3 className="mt-2 font-display text-title-md uppercase leading-snug text-cream">
                      {book.title}
                    </h3>
                    <p className="mt-2 text-xs text-cream/75">{book.author}</p>
                  </div>

                  <p className="line-clamp-3 text-body-sm leading-relaxed text-on-surface-variant">
                    {book.synopsis}
                  </p>
                </div>

                <div className="mt-space-lg flex items-center justify-between border-t border-primary/10 pt-space-md">
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    {book.isbn ? `ISBN ${book.isbn}` : book.publisher}
                  </span>

                  <button
                    aria-expanded={isSelected}
                    className={`group/btn inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 font-display text-label-xs font-semibold uppercase tracking-wider transition-all duration-200 active:scale-[0.98] ${
                      isSelected
                        ? "bg-secondary text-on-secondary"
                        : "bg-primary text-cream hover:bg-secondary hover:text-on-secondary"
                    }`}
                    onClick={() => handleToggleBook(book.id)}
                    type="button"
                  >
                    <span>{isSelected ? "Hide Dossier" : "Inspect Volume"}</span>
                    <ArrowForwardIcon
                      className={`h-3.5 w-3.5 transition-transform duration-300 ${
                        isSelected ? "rotate-90" : "group-hover/btn:translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
