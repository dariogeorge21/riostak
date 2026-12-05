"use client";

import { useState, useTransition } from "react";
import {
  type ArticleItem,
  createArticleAction,
  deleteArticleAction,
  toggleArticleStatusAction,
  updateArticleAction,
} from "@/app/actions/articleActions";
import { ArrowForwardIcon, SpinnerIcon } from "@/components/Icons";
import { getMarkdownStats, normalizeMarkdown } from "@/utils/markdown";
import RichMarkdownEditor from "./RichMarkdownEditor";

const ARTICLE_CATEGORIES = [
  "Research Briefs",
  "Essays",
  "Commentary",
  "Policy Notes",
] as const;

interface ArticleManagerProps {
  initialArticles: ArticleItem[];
}

export default function ArticleManager({ initialArticles }: ArticleManagerProps) {
  const [articles, setArticles] = useState<ArticleItem[]>(initialArticles);
  const [isCreating, setIsCreating] = useState(false);
  const [createKey, setCreateKey] = useState(0);
  const [createReadingTime, setCreateReadingTime] = useState("5 min read");
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [deletingArticleId, setDeletingArticleId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredArticles = articles.filter((a) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      a.title.toLowerCase().includes(q) ||
      a.excerpt.toLowerCase().includes(q) ||
      a.author_name.toLowerCase().includes(q) ||
      a.index_code.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" ? true : a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await createArticleAction(formData);
      if (res.success) {
        setIsCreating(false);
        setCreateKey((prev) => prev + 1);
        const rawContent = normalizeMarkdown(formData.get("content")?.toString() || "");
        const computedTime = getMarkdownStats(rawContent).readingTime;
        const title = formData.get("title")?.toString().trim() || "";
        const newArticle: ArticleItem = {
          id: `temp-${Date.now()}`,
          title,
          slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
          index_code: formData.get("index_code")?.toString().trim() || "A-04",
          category: formData.get("category")?.toString().trim() || "Research Briefs",
          excerpt: formData.get("excerpt")?.toString().trim() || "",
          content: rawContent,
          author_name: formData.get("author_name")?.toString().trim() || "RIOSTAK Fellowship",
          author_title: formData.get("author_title")?.toString().trim() || "Academic Secretariat",
          reading_time: formData.get("reading_time")?.toString().trim() || computedTime,
          status: (formData.get("status")?.toString() as "published" | "draft") || "published",
          published_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        };
        setArticles((prev) => [newArticle, ...prev]);
      } else {
        setFormError(res.error || "Failed to create article.");
      }
    });
  };

  const handleUpdateSubmit = (id: string, e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await updateArticleAction(id, formData);
      if (res.success) {
        setEditingArticleId(null);
        const rawContent = normalizeMarkdown(formData.get("content")?.toString() || "");
        setArticles((prev) =>
          prev.map((a) =>
            a.id === id
              ? {
                  ...a,
                  title: formData.get("title")?.toString().trim() || a.title,
                  index_code: formData.get("index_code")?.toString().trim() || a.index_code,
                  category: formData.get("category")?.toString().trim() || a.category,
                  excerpt: formData.get("excerpt")?.toString().trim() || a.excerpt,
                  content: rawContent,
                  author_name: formData.get("author_name")?.toString().trim() || a.author_name,
                  author_title: formData.get("author_title")?.toString().trim() || a.author_title,
                  reading_time: formData.get("reading_time")?.toString().trim() || a.reading_time,
                  status: (formData.get("status")?.toString() as "published" | "draft") || a.status,
                }
              : a
          )
        );
      } else {
        setFormError(res.error || "Failed to update article.");
      }
    });
  };

  const handleDelete = (id: string) => {
    setPendingAction(`delete:${id}`);
    startTransition(async () => {
      const res = await deleteArticleAction(id);
      setPendingAction(null);
      if (res.success) {
        setArticles((prev) => prev.filter((a) => a.id !== id));
        setDeletingArticleId(null);
      } else {
        setFormError(res.error || "Failed to delete article.");
      }
    });
  };

  const handleToggleStatus = (article: ArticleItem) => {
    setPendingAction(`toggle:${article.id}`);
    startTransition(async () => {
      const res = await toggleArticleStatusAction(article.id, article.status);
      setPendingAction(null);
      if (res.success) {
        setArticles((prev) =>
          prev.map((a) =>
            a.id === article.id
              ? { ...a, status: a.status === "published" ? "draft" : "published" }
              : a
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
            02 // Editorial Journal
          </p>
          <h1 className="font-display text-headline-md uppercase text-primary">
            Manage Articles
          </h1>
        </div>
        <button
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-display text-label-xs font-semibold uppercase tracking-wider text-cream transition-colors hover:bg-secondary hover:text-on-secondary"
          onClick={() => {
            setIsCreating((prev) => !prev);
            setEditingArticleId(null);
            setFormError(null);
          }}
          type="button"
        >
          <span>{isCreating ? "Close Form" : "+ Add Article"}</span>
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
            key={createKey}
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
                  defaultValue={`A-0${articles.length + 1}`}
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
                  defaultValue="Research Briefs"
                  name="category"
                >
                  {ARTICLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Author Name
              </label>
              <input
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                defaultValue="RIOSTAK Fellowship"
                name="author_name"
                type="text"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                  Reading Time
                </label>
                <input
                  className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                  name="reading_time"
                  onChange={(e) => setCreateReadingTime(e.target.value)}
                  type="text"
                  value={createReadingTime}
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

            <div className="md:col-span-2">
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Author Title
              </label>
              <input
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                defaultValue="Academic Secretariat"
                name="author_title"
                type="text"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Excerpt *
              </label>
              <textarea
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                name="excerpt"
                required
                rows={2}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Article Body (Markdown) *
              </label>
              <RichMarkdownEditor
                name="content"
                onReadingTimeSuggestion={setCreateReadingTime}
                required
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
                <span>{isPending ? "Publishing..." : "Create Article"}</span>
                {!isPending ? <ArrowForwardIcon className="h-3.5 w-3.5" /> : null}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          aria-label="Search managed articles"
          className="min-h-10 w-full max-w-sm rounded-full border border-primary/20 bg-surface-container-lowest px-4 py-1.5 text-body-sm text-primary"
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter by title, author, index..."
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

      {/* Article List */}
      <div className="divide-y divide-primary/15 border-y border-primary/15">
        {filteredArticles.map((article) => {
          const isEditing = editingArticleId === article.id;
          const isDeleting = deletingArticleId === article.id;

          return (
            <div key={article.id} className="py-space-md">
              <div className="flex flex-wrap items-center justify-between gap-space-md">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-secondary">
                      {article.index_code}
                    </span>
                    <span className="rounded-full bg-cream px-2.5 py-0.5 font-display text-[10px] uppercase tracking-wider text-primary">
                      {article.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                        article.status === "published"
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {article.status}
                    </span>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {article.reading_time}
                    </span>
                  </div>
                  <h2 className="mt-1 font-display text-title-md uppercase text-primary">
                    {article.title}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">
                    {article.author_name} — {article.author_title}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-primary/20 px-3.5 font-display text-label-xs uppercase text-primary hover:bg-cream disabled:opacity-50"
                    disabled={isPending}
                    onClick={() => handleToggleStatus(article)}
                    type="button"
                  >
                    {isPending && pendingAction === `toggle:${article.id}` ? (
                      <>
                        <SpinnerIcon className="h-3 w-3" />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <span>{article.status === "published" ? "Unpublish" : "Publish"}</span>
                    )}
                  </button>
                  <button
                    className="min-h-9 rounded-full bg-primary px-4 font-display text-label-xs uppercase text-cream hover:bg-secondary"
                    onClick={() => {
                      setEditingArticleId(isEditing ? null : article.id);
                      setDeletingArticleId(null);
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
                        onClick={() => handleDelete(article.id)}
                        type="button"
                      >
                        {isPending && pendingAction === `delete:${article.id}` ? (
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
                        onClick={() => setDeletingArticleId(null)}
                        type="button"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      className="min-h-9 rounded-full border border-red-200 px-3.5 font-display text-label-xs uppercase text-red-700 hover:bg-red-50"
                      onClick={() => setDeletingArticleId(article.id)}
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
                  onSubmit={(e) => handleUpdateSubmit(article.id, e)}
                >
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Title *
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={article.title}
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
                        defaultValue={article.index_code}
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
                        defaultValue={article.category}
                        name="category"
                      >
                        {ARTICLE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Author Name
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={article.author_name}
                      name="author_name"
                      type="text"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        Reading Time
                      </label>
                      <input
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                        defaultValue={article.reading_time}
                        name="reading_time"
                        type="text"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        Status
                      </label>
                      <select
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                        defaultValue={article.status}
                        name="status"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Author Title
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={article.author_title}
                      name="author_title"
                      type="text"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Excerpt *
                    </label>
                    <textarea
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={article.excerpt}
                      name="excerpt"
                      required
                      rows={2}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Article Body (Markdown) *
                    </label>
                    <RichMarkdownEditor
                      defaultValue={article.content}
                      name="content"
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-3 md:col-span-2">
                    <button
                      className="min-h-10 rounded-full border border-primary/20 px-5 font-display text-label-xs uppercase text-primary"
                      onClick={() => setEditingArticleId(null)}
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
