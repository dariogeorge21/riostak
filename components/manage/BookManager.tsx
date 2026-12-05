"use client";

import { useState, useTransition } from "react";
import {
  type BookItem,
  createBookAction,
  deleteBookAction,
  toggleBookStatusAction,
  updateBookAction,
} from "@/app/actions/bookActions";
import { ArrowForwardIcon, SpinnerIcon } from "@/components/Icons";

const BOOK_CATEGORIES = [
  "Institute Editions",
  "Foundational Texts",
  "Neuroscience",
  "Philosophy",
] as const;

interface BookManagerProps {
  initialBooks: BookItem[];
}

export default function BookManager({ initialBooks }: BookManagerProps) {
  const [books, setBooks] = useState<BookItem[]>(initialBooks);
  const [isCreating, setIsCreating] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [deletingBookId, setDeletingBookId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredBooks = books.filter((b) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.isbn.toLowerCase().includes(q) ||
      b.index_code.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" ? true : b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await createBookAction(formData);
      if (res.success) {
        setIsCreating(false);
        const takeaways = (formData.get("key_takeaways")?.toString() || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        const title = formData.get("title")?.toString().trim() || "";
        const newBook: BookItem = {
          id: `temp-${Date.now()}`,
          slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
          index_code: formData.get("index_code")?.toString().trim() || "B-04",
          category: formData.get("category")?.toString().trim() || "Foundational Texts",
          title,
          subtitle: formData.get("subtitle")?.toString().trim() || "",
          author: formData.get("author")?.toString().trim() || "RIOSTAK Fellowship",
          isbn: formData.get("isbn")?.toString().trim() || "",
          publication_year: formData.get("publication_year")?.toString().trim() || "2026",
          page_count: Number.parseInt(formData.get("page_count")?.toString() || "240", 10) || 240,
          publisher: formData.get("publisher")?.toString().trim() || "RIOSTAK Press",
          synopsis: formData.get("synopsis")?.toString().trim() || "",
          key_takeaways: takeaways,
          cover_image: formData.get("cover_image")?.toString().trim() || null,
          external_url: formData.get("external_url")?.toString().trim() || null,
          status: (formData.get("status")?.toString() as "published" | "draft") || "published",
          sort_order: Number.parseInt(formData.get("sort_order")?.toString() || "0", 10) || 0,
          published_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        };
        setBooks((prev) => [newBook, ...prev]);
      } else {
        setFormError(res.error || "Failed to create book entry.");
      }
    });
  };

  const handleUpdateSubmit = (id: string, e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await updateBookAction(id, formData);
      if (res.success) {
        setEditingBookId(null);
        const takeaways = (formData.get("key_takeaways")?.toString() || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        setBooks((prev) =>
          prev.map((b) =>
            b.id === id
              ? {
                  ...b,
                  title: formData.get("title")?.toString().trim() || b.title,
                  subtitle: formData.get("subtitle")?.toString().trim() || "",
                  index_code: formData.get("index_code")?.toString().trim() || b.index_code,
                  category: formData.get("category")?.toString().trim() || b.category,
                  author: formData.get("author")?.toString().trim() || b.author,
                  isbn: formData.get("isbn")?.toString().trim() || "",
                  publication_year:
                    formData.get("publication_year")?.toString().trim() || b.publication_year,
                  page_count:
                    Number.parseInt(formData.get("page_count")?.toString() || "240", 10) ||
                    b.page_count,
                  publisher: formData.get("publisher")?.toString().trim() || b.publisher,
                  synopsis: formData.get("synopsis")?.toString().trim() || b.synopsis,
                  key_takeaways: takeaways,
                  cover_image: formData.get("cover_image")?.toString().trim() || null,
                  external_url: formData.get("external_url")?.toString().trim() || null,
                  status: (formData.get("status")?.toString() as "published" | "draft") || b.status,
                }
              : b
          )
        );
      } else {
        setFormError(res.error || "Failed to update book entry.");
      }
    });
  };

  const handleDelete = (id: string) => {
    setPendingAction(`delete:${id}`);
    startTransition(async () => {
      const res = await deleteBookAction(id);
      setPendingAction(null);
      if (res.success) {
        setBooks((prev) => prev.filter((b) => b.id !== id));
        setDeletingBookId(null);
      } else {
        setFormError(res.error || "Failed to delete book entry.");
      }
    });
  };

  const handleToggleStatus = (book: BookItem) => {
    setPendingAction(`toggle:${book.id}`);
    startTransition(async () => {
      const res = await toggleBookStatusAction(book.id, book.status);
      setPendingAction(null);
      if (res.success) {
        setBooks((prev) =>
          prev.map((b) =>
            b.id === book.id
              ? { ...b, status: b.status === "published" ? "draft" : "published" }
              : b
          )
        );
      }
    });
  };

  return (
    <div className="flex flex-col gap-space-lg">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-space-md border-b border-primary/15 pb-space-md">
        <div>
          <p className="font-display text-label-xs font-bold uppercase tracking-[0.2em] text-secondary">
            03 // Bibliographic Library
          </p>
          <h1 className="font-display text-headline-md uppercase text-primary">
            Manage Books
          </h1>
        </div>
        <button
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-display text-label-xs font-semibold uppercase tracking-wider text-cream transition-colors hover:bg-secondary hover:text-on-secondary"
          onClick={() => {
            setIsCreating((prev) => !prev);
            setEditingBookId(null);
            setFormError(null);
          }}
          type="button"
        >
          <span>{isCreating ? "Close Form" : "+ Add Book"}</span>
        </button>
      </div>

      {formError ? (
        <div
          className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-body-sm text-red-900"
          role="alert"
        >
          {formError}
        </div>
      ) : null}

      {/* Create Drawer */}
      <div
        className={`grid transition-all duration-300 ${
          isCreating ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <form
            className="mb-space-md grid grid-cols-1 gap-space-md border border-primary/15 bg-surface-container-low p-space-lg md:grid-cols-2"
            onSubmit={handleCreateSubmit}
          >
            <div>
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Title *
              </label>
              <input
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                name="title"
                required
                type="text"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                  Index Code
                </label>
                <input
                  className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                  defaultValue={`B-0${books.length + 1}`}
                  name="index_code"
                  type="text"
                />
              </div>
              <div>
                <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                  Category
                </label>
                <select
                  className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                  defaultValue="Foundational Texts"
                  name="category"
                >
                  {BOOK_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Subtitle
              </label>
              <input
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                name="subtitle"
                type="text"
              />
            </div>

            <div>
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Author(s) *
              </label>
              <input
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                name="author"
                required
                type="text"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                  Year
                </label>
                <input
                  className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                  defaultValue="2026"
                  name="publication_year"
                  type="text"
                />
              </div>
              <div>
                <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                  Pages
                </label>
                <input
                  className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                  defaultValue={240}
                  name="page_count"
                  type="number"
                />
              </div>
              <div>
                <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                  Status
                </label>
                <select
                  className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                  defaultValue="published"
                  name="status"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                  Publisher
                </label>
                <input
                  className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                  defaultValue="RIOSTAK Press"
                  name="publisher"
                  type="text"
                />
              </div>
              <div>
                <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                  ISBN
                </label>
                <input
                  className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                  name="isbn"
                  type="text"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                External URL
              </label>
              <input
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                name="external_url"
                placeholder="https://..."
                type="url"
              />
            </div>

            <div>
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Cover Image URL (Optional)
              </label>
              <input
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                name="cover_image"
                type="text"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Synopsis *
              </label>
              <textarea
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                name="synopsis"
                required
                rows={3}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Key Themes (one per line)
              </label>
              <textarea
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                name="key_takeaways"
                rows={3}
              />
            </div>

            <div className="flex items-center justify-end gap-3 md:col-span-2">
              <button
                className="min-h-10 rounded-full border border-primary/20 px-5 font-display text-label-xs uppercase text-primary hover:bg-cream"
                onClick={() => setIsCreating(false)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-6 font-display text-label-xs font-semibold uppercase tracking-wider text-cream hover:bg-secondary disabled:opacity-50"
                disabled={isPending}
                type="submit"
              >
                {isPending ? <SpinnerIcon className="h-3.5 w-3.5" /> : null}
                <span>{isPending ? "Saving..." : "Create Book"}</span>
                {!isPending ? <ArrowForwardIcon className="h-3.5 w-3.5" /> : null}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          aria-label="Search managed books"
          className="min-h-10 w-full max-w-sm rounded-full border border-primary/20 bg-surface-container-lowest px-4 py-1.5 text-body-sm text-primary"
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter by title, author, ISBN..."
          type="search"
          value={searchQuery}
        />
        <div className="flex items-center gap-2">
          {(["all", "published", "draft"] as const).map((status) => (
            <button
              key={status}
              className={`min-h-9 rounded-full px-3.5 font-display text-label-xs uppercase tracking-wider ${
                statusFilter === status
                  ? "bg-primary text-cream"
                  : "bg-surface-container text-on-surface-variant hover:text-primary"
              }`}
              onClick={() => setStatusFilter(status)}
              type="button"
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Book List */}
      <div className="divide-y divide-primary/15 border-y border-primary/15">
        {filteredBooks.map((book) => {
          const isEditing = editingBookId === book.id;
          const isDeleting = deletingBookId === book.id;

          return (
            <div key={book.id} className="py-space-md">
              <div className="flex flex-wrap items-center justify-between gap-space-md">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-secondary">
                      {book.index_code}
                    </span>
                    <span className="rounded-full bg-cream px-2.5 py-0.5 font-display text-[10px] uppercase tracking-wider text-primary">
                      {book.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                        book.status === "published"
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {book.status}
                    </span>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {book.publication_year} • {book.page_count}p
                    </span>
                  </div>
                  <h2 className="mt-1 font-display text-title-md uppercase text-primary">
                    {book.title}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">
                    {book.author} — {book.publisher}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-primary/20 px-3.5 font-display text-label-xs uppercase text-primary hover:bg-cream disabled:opacity-50"
                    disabled={isPending}
                    onClick={() => handleToggleStatus(book)}
                    type="button"
                  >
                    {isPending && pendingAction === `toggle:${book.id}` ? (
                      <>
                        <SpinnerIcon className="h-3 w-3" />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <span>{book.status === "published" ? "Unpublish" : "Publish"}</span>
                    )}
                  </button>
                  <button
                    className="min-h-9 rounded-full bg-primary px-4 font-display text-label-xs uppercase text-cream hover:bg-secondary"
                    onClick={() => {
                      setEditingBookId(isEditing ? null : book.id);
                      setDeletingBookId(null);
                    }}
                    type="button"
                  >
                    {isEditing ? "Close" : "Edit"}
                  </button>
                  {isDeleting ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-red-700 px-3.5 font-display text-label-xs uppercase text-white hover:bg-red-800 disabled:opacity-50"
                        disabled={isPending}
                        onClick={() => handleDelete(book.id)}
                        type="button"
                      >
                        {isPending && pendingAction === `delete:${book.id}` ? (
                          <>
                            <SpinnerIcon className="h-3 w-3" />
                            <span>Deleting...</span>
                          </>
                        ) : (
                          <span>Confirm</span>
                        )}
                      </button>
                      <button
                        className="min-h-9 rounded-full border border-primary/20 px-3 font-display text-label-xs uppercase text-primary"
                        onClick={() => setDeletingBookId(null)}
                        type="button"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      className="min-h-9 rounded-full border border-red-200 px-3.5 font-display text-label-xs uppercase text-red-700 hover:bg-red-50"
                      onClick={() => setDeletingBookId(book.id)}
                      type="button"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {/* Inline Edit Drawer */}
              {isEditing ? (
                <form
                  className="mt-space-md grid grid-cols-1 gap-space-md border border-primary/15 bg-surface-container-low p-space-lg md:grid-cols-2"
                  onSubmit={(e) => handleUpdateSubmit(book.id, e)}
                >
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Title *
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={book.title}
                      name="title"
                      required
                      type="text"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        Index Code
                      </label>
                      <input
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                        defaultValue={book.index_code}
                        name="index_code"
                        type="text"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        Category
                      </label>
                      <select
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                        defaultValue={book.category}
                        name="category"
                      >
                        {BOOK_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Subtitle
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={book.subtitle}
                      name="subtitle"
                      type="text"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Author(s) *
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={book.author}
                      name="author"
                      required
                      type="text"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        Year
                      </label>
                      <input
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                        defaultValue={book.publication_year}
                        name="publication_year"
                        type="text"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        Pages
                      </label>
                      <input
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                        defaultValue={book.page_count}
                        name="page_count"
                        type="number"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        Status
                      </label>
                      <select
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                        defaultValue={book.status}
                        name="status"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        Publisher
                      </label>
                      <input
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                        defaultValue={book.publisher}
                        name="publisher"
                        type="text"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        ISBN
                      </label>
                      <input
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                        defaultValue={book.isbn}
                        name="isbn"
                        type="text"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      External URL
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={book.external_url || ""}
                      name="external_url"
                      type="url"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Cover Image URL (Optional)
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={book.cover_image || ""}
                      name="cover_image"
                      type="text"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Synopsis *
                    </label>
                    <textarea
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={book.synopsis}
                      name="synopsis"
                      required
                      rows={3}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Key Themes (one per line)
                    </label>
                    <textarea
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={(book.key_takeaways || []).join("\n")}
                      name="key_takeaways"
                      rows={3}
                    />
                  </div>
                  <div className="flex justify-end gap-3 md:col-span-2">
                    <button
                      className="min-h-10 rounded-full border border-primary/20 px-5 font-display text-label-xs uppercase text-primary"
                      onClick={() => setEditingBookId(null)}
                      type="button"
                    >
                      Cancel
                    </button>
                    <button
                      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-6 font-display text-label-xs font-semibold uppercase text-cream hover:bg-secondary disabled:opacity-50"
                      disabled={isPending}
                      type="submit"
                    >
                      {isPending ? <SpinnerIcon className="h-3.5 w-3.5" /> : null}
                      <span>{isPending ? "Updating..." : "Save Changes"}</span>
                    </button>
                  </div>
                </form>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
