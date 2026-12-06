"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  createVideoAction,
  deleteVideoAction,
  toggleVideoStatusAction,
  updateVideoAction,
  type VideoItem,
} from "@/app/actions/videoActions";
import { ArrowForwardIcon, SpinnerIcon } from "@/components/Icons";

const VIDEO_CATEGORIES = [
  "Lectures",
  "Somatic Praxis",
  "Symposiums",
  "Field Dispatches",
] as const;

interface VideoManagerProps {
  initialVideos: VideoItem[];
}

export default function VideoManager({ initialVideos }: VideoManagerProps) {
  const router = useRouter();
  const [videos, setVideos] = useState<VideoItem[]>(initialVideos);
  const [isCreating, setIsCreating] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [deletingVideoId, setDeletingVideoId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredVideos = videos.filter((v) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      v.title.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q) ||
      v.speaker_name.toLowerCase().includes(q) ||
      v.index_code.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" ? true : v.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const syncFromApi = async () => {
    try {
      const res = await fetch("/api/videos?scope=all", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as { items?: VideoItem[] };
        if (Array.isArray(json.items)) {
          setVideos(json.items);
        }
      }
    } finally {
      router.refresh();
    }
  };

  const handleCreateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await createVideoAction(formData);
      if (res.success) {
        setIsCreating(false);
        await syncFromApi();
      } else {
        setFormError(res.error || "Failed to create video entry.");
      }
    });
  };

  const handleUpdateSubmit = (id: string, e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await updateVideoAction(id, formData);
      if (res.success) {
        setEditingVideoId(null);
        await syncFromApi();
      } else {
        setFormError(res.error || "Failed to update video entry.");
      }
    });
  };

  const handleDelete = (id: string) => {
    setPendingAction(`delete:${id}`);
    startTransition(async () => {
      const res = await deleteVideoAction(id);
      setPendingAction(null);
      if (res.success) {
        setDeletingVideoId(null);
        await syncFromApi();
      } else {
        setFormError(res.error || "Failed to delete video entry.");
      }
    });
  };

  const handleToggleStatus = (video: VideoItem) => {
    setPendingAction(`toggle:${video.id}`);
    startTransition(async () => {
      const res = await toggleVideoStatusAction(video.id, video.status);
      setPendingAction(null);
      if (res.success) {
        await syncFromApi();
      } else {
        setFormError(res.error || "Failed to toggle video status.");
      }
    });
  };

  return (
    <div className="flex flex-col gap-space-lg">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-space-md border-b border-primary/15 pb-space-md">
        <div>
          <p className="font-display text-label-xs font-bold uppercase tracking-[0.2em] text-secondary">
            01 // Audiovisual Archive
          </p>
          <h1 className="font-display text-headline-md uppercase text-primary">
            Manage Videos
          </h1>
        </div>
        <button
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-display text-label-xs font-semibold uppercase tracking-wider text-cream transition-colors hover:bg-secondary hover:text-on-secondary"
          onClick={() => {
            setIsCreating((prev) => !prev);
            setEditingVideoId(null);
            setFormError(null);
          }}
          type="button"
        >
          <span>{isCreating ? "Close Form" : "+ Add Video"}</span>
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
        aria-hidden={!isCreating}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isCreating ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <form
            className={`mb-space-md grid grid-cols-1 gap-space-md border border-primary/15 bg-surface-container-low p-space-lg transition-transform duration-300 ease-out md:grid-cols-2 ${
              isCreating ? "translate-y-0" : "-translate-y-2"
            }`}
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
                  defaultValue={`V-0${videos.length + 1}`}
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
                  defaultValue="Lectures"
                  name="category"
                >
                  {VIDEO_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                YouTube URL or Video ID *
              </label>
              <input
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                name="youtube_url"
                placeholder="https://www.youtube.com/watch?v=..."
                required
                type="text"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                  Duration
                </label>
                <input
                  className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                  defaultValue="15:00"
                  name="duration"
                  type="text"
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

            <div>
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Speaker Name
              </label>
              <input
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                defaultValue="RIOSTAK Faculty"
                name="speaker_name"
                type="text"
              />
            </div>

            <div>
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Speaker Title
              </label>
              <input
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                defaultValue="Academic Fellow"
                name="speaker_title"
                type="text"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Description *
              </label>
              <textarea
                className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                name="description"
                required
                rows={3}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                Key Takeaways (one per line)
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
                <span>{isPending ? "Saving..." : "Create Video"}</span>
                {!isPending ? <ArrowForwardIcon className="h-3.5 w-3.5" /> : null}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          aria-label="Search managed videos"
          className="min-h-10 w-full max-w-sm rounded-full border border-primary/20 bg-surface-container-lowest px-4 py-1.5 text-body-sm text-primary"
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter by title, speaker, index..."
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

      {/* Video List */}
      {filteredVideos.length === 0 ? (
        <div className="border border-primary/15 bg-surface-container-low p-space-xl text-center">
          <p className="font-display text-title-md uppercase text-primary">
            {videos.length === 0 ? "No Videos in Database" : "No Matching Videos"}
          </p>
          <p className="mt-space-xs text-body-sm text-on-surface-variant">
            {videos.length === 0
              ? 'Click "+ Add Video" above to create your first video record.'
              : "Adjust your search or status filter to view videos."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-primary/15 border-y border-primary/15">
          {filteredVideos.map((video) => {
          const isEditing = editingVideoId === video.id;
          const isDeleting = deletingVideoId === video.id;

          return (
            <div key={video.id} className="py-space-lg">
              <div className="flex flex-col gap-space-md">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-secondary">
                      {video.index_code}
                    </span>
                    <span className="rounded-full bg-cream px-2.5 py-0.5 font-display text-[10px] uppercase tracking-wider text-primary">
                      {video.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                        video.status === "published"
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {video.status}
                    </span>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {video.duration}
                    </span>
                  </div>
                  <h2 className="mt-1 font-display text-title-md uppercase text-primary">
                    {video.title}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">
                    {video.speaker_name} — {video.speaker_title}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 border-t border-primary/8 pt-space-sm">
                  <button
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-primary/20 px-4 font-display text-label-xs uppercase text-primary transition-colors hover:bg-cream disabled:opacity-50"
                    disabled={isPending}
                    onClick={() => handleToggleStatus(video)}
                    type="button"
                  >
                    {isPending && pendingAction === `toggle:${video.id}` ? (
                      <>
                        <SpinnerIcon className="h-3 w-3" />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <span>{video.status === "published" ? "Unpublish" : "Publish"}</span>
                    )}
                  </button>
                  <button
                    className="min-h-10 rounded-full bg-primary px-5 font-display text-label-xs uppercase text-cream transition-colors hover:bg-secondary"
                    onClick={() => {
                      setEditingVideoId(isEditing ? null : video.id);
                      setDeletingVideoId(null);
                    }}
                    type="button"
                  >
                    {isEditing ? "Close" : "Edit"}
                  </button>
                  {isDeleting ? (
                    <div className="flex items-center gap-2">
                      <button
                        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-red-700 px-4 font-display text-label-xs uppercase text-white transition-colors hover:bg-red-800 disabled:opacity-50"
                        disabled={isPending}
                        onClick={() => handleDelete(video.id)}
                        type="button"
                      >
                        {isPending && pendingAction === `delete:${video.id}` ? (
                          <>
                            <SpinnerIcon className="h-3 w-3" />
                            <span>Deleting...</span>
                          </>
                        ) : (
                          <span>Confirm</span>
                        )}
                      </button>
                      <button
                        className="min-h-10 rounded-full border border-primary/20 px-4 font-display text-label-xs uppercase text-primary transition-colors hover:bg-cream"
                        onClick={() => setDeletingVideoId(null)}
                        type="button"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      className="min-h-10 rounded-full border border-red-200 px-4 font-display text-label-xs uppercase text-red-700 transition-colors hover:bg-red-50"
                      onClick={() => setDeletingVideoId(video.id)}
                      type="button"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {/* Inline Edit Drawer */}
              <div
                aria-hidden={!isEditing}
                className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${
                  isEditing
                    ? "mt-space-md grid-rows-[1fr] opacity-100"
                    : "pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <form
                    className={`grid grid-cols-1 gap-space-md border border-primary/15 bg-surface-container-low p-space-lg transition-transform duration-300 ease-out md:grid-cols-2 ${
                      isEditing ? "translate-y-0" : "-translate-y-2"
                    }`}
                    onSubmit={(e) => handleUpdateSubmit(video.id, e)}
                  >
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Title *
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={video.title}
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
                        defaultValue={video.index_code}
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
                        defaultValue={video.category}
                        name="category"
                      >
                        {VIDEO_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      YouTube URL *
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={video.youtube_url}
                      name="youtube_url"
                      required
                      type="text"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        Duration
                      </label>
                      <input
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 font-mono text-body-sm text-primary"
                        defaultValue={video.duration}
                        name="duration"
                        type="text"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                        Status
                      </label>
                      <select
                        className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                        defaultValue={video.status}
                        name="status"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Speaker Name
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={video.speaker_name}
                      name="speaker_name"
                      type="text"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Speaker Title
                    </label>
                    <input
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={video.speaker_title}
                      name="speaker_title"
                      type="text"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Description *
                    </label>
                    <textarea
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={video.description}
                      name="description"
                      required
                      rows={3}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block font-display text-label-xs uppercase text-primary">
                      Key Takeaways (one per line)
                    </label>
                    <textarea
                      className="w-full border border-primary/20 bg-surface-container-lowest px-3 py-2 text-body-sm text-primary"
                      defaultValue={(video.key_takeaways || []).join("\n")}
                      name="key_takeaways"
                      rows={3}
                    />
                  </div>
                  <div className="flex justify-end gap-3 md:col-span-2">
                    <button
                      className="min-h-10 rounded-full border border-primary/20 px-5 font-display text-label-xs uppercase text-primary"
                      onClick={() => setEditingVideoId(null)}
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
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}
    </div>
  );
}
