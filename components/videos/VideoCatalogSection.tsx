"use client";

import { useEffect, useState } from "react";
import type { VideoItem } from "@/app/actions/videoActions";
import { ArrowForwardIcon, VerifiedIcon } from "@/components/Icons";
import { getYoutubeEmbedUrl } from "@/utils/youtube";

interface VideoCatalogSectionProps {
  videos: readonly VideoItem[];
}

export default function VideoCatalogSection({ videos: initialVideos }: VideoCatalogSectionProps) {
  const [videos, setVideos] = useState<readonly VideoItem[]>(initialVideos);
  const [isSyncing, setIsSyncing] = useState<boolean>(initialVideos.length === 0);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeVideoId, setActiveVideoId] = useState<string>(initialVideos[0]?.id ?? "");
  const [isStageOpen, setIsStageOpen] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    const syncVideos = async () => {
      try {
        const res = await fetch("/api/videos", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { items?: VideoItem[] };
        if (active && Array.isArray(json.items)) {
          setVideos(json.items);
        }
      } catch {
        // Keep server-rendered DB state if client refresh fails
      } finally {
        if (active) {
          setIsSyncing(false);
        }
      }
    };
    syncVideos();
    return () => {
      active = false;
    };
  }, []);

  const categories = ["All", ...Array.from(new Set(videos.map((v) => v.category)))];

  const filteredVideos = videos.filter((video) => {
    const matchesCategory =
      selectedCategory === "All" || video.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      video.title.toLowerCase().includes(q) ||
      video.description.toLowerCase().includes(q) ||
      video.speaker_name.toLowerCase().includes(q) ||
      video.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const activeVideo =
    videos.find((v) => v.id === activeVideoId) || filteredVideos[0] || videos[0] || null;

  const handleSelectVideo = (videoId: string) => {
    setActiveVideoId(videoId);
    setIsStageOpen(true);
    const stageEl = document.getElementById("screening-stage");
    if (stageEl) {
      stageEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (isSyncing && videos.length === 0) {
    return (
      <div aria-busy="true" aria-label="Loading videos" className="flex flex-col gap-space-lg py-space-lg animate-pulse">
        <div className="aspect-video w-full rounded-xs bg-primary/10" />
        <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-3">
          <div className="h-56 rounded-xs bg-primary/5" />
          <div className="h-56 rounded-xs bg-primary/5" />
          <div className="h-56 rounded-xs bg-primary/5" />
        </div>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="border border-primary/15 bg-surface-container-lowest p-space-2xl text-center">
        <p className="font-display text-label-xs font-bold uppercase tracking-widest text-secondary">
          Media Archive In Curation
        </p>
        <p className="mt-space-sm font-display text-title-md uppercase text-primary">
          No Published Videos Available
        </p>
        <p className="mx-auto mt-space-xs max-w-md text-body-sm text-on-surface-variant">
          New lectures and somatic praxis recordings are currently being prepared by the faculty.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-space-2xl">
      {/* Featured Screening Stage (smooth open, close & video-switch transitions) */}
      {activeVideo ? (
        <div
          aria-hidden={!isStageOpen}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            isStageOpen
              ? "grid-rows-[1fr] opacity-100"
              : "pointer-events-none -mt-space-2xl grid-rows-[0fr] opacity-0"
          }`}
          id="screening-stage"
        >
          <div className="overflow-hidden">
            <section
              aria-labelledby="screening-stage-title"
              className="animate-panel-reveal scroll-mt-24 overflow-hidden border border-primary/15 bg-primary text-cream shadow-lg"
              key={activeVideo.id}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* 16:9 Privacy-Enhanced YouTube Player */}
                <div className="bg-navy-deep lg:col-span-7">
                  <div className="relative aspect-video w-full">
                    <iframe
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full border-0"
                      src={getYoutubeEmbedUrl(activeVideo.youtube_url)}
                      title={activeVideo.title}
                    />
                  </div>
                </div>

                {/* Active Video Dossier */}
                <div className="flex flex-col justify-between p-space-lg sm:p-space-xl lg:col-span-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream/15 pb-space-sm">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex rounded-full bg-gold px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
                          {activeVideo.index_code}
                        </span>
                        <span className="font-display text-label-xs uppercase tracking-[0.18em] text-secondary-container">
                          {activeVideo.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-cream/75">{activeVideo.duration}</span>
                        <button
                          className="font-display text-[11px] uppercase tracking-wider text-cream/70 underline-offset-4 transition-colors hover:text-cream hover:underline"
                          onClick={() => setIsStageOpen(false)}
                          type="button"
                        >
                          Close
                        </button>
                      </div>
                    </div>

                    <h2
                      className="mt-space-md font-display text-headline-sm uppercase leading-tight text-cream sm:text-headline-md"
                      id="screening-stage-title"
                    >
                      {activeVideo.title}
                    </h2>

                    <p className="mt-space-sm text-body-sm leading-relaxed text-cream/85">
                      {activeVideo.description}
                    </p>

                    {activeVideo.key_takeaways && activeVideo.key_takeaways.length > 0 ? (
                      <div className="mt-space-lg border-t border-cream/15 pt-space-md">
                        <p className="mb-space-xs font-display text-label-xs uppercase tracking-[0.18em] text-secondary-container">
                          Key Takeaways
                        </p>
                        <ul className="space-y-1.5 text-body-sm text-cream/85">
                          {activeVideo.key_takeaways.map((point) => (
                            <li key={point} className="flex items-start gap-2">
                              <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-space-lg flex items-center justify-between border-t border-cream/15 pt-space-md">
                    <div>
                      <p className="font-display text-label-xs font-bold uppercase tracking-wider text-cream">
                        {activeVideo.speaker_name}
                      </p>
                      <p className="text-[12px] text-cream/70">{activeVideo.speaker_title}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-display text-label-xs uppercase tracking-wider text-secondary-container">
                      <VerifiedIcon className="h-4 w-4" />
                      <span>Now Screening</span>
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      ) : null}

      {/* Filter & Search Bar */}
      <div className="flex flex-col justify-between gap-space-md border-b border-primary/15 pb-space-md md:flex-row md:items-center">
        <div
          aria-label="Video category filter"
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
            <label className="sr-only" htmlFor="video-search">
              Search videos
            </label>
            <input
              className="min-h-10 w-full rounded-full border border-primary/20 bg-surface-container-lowest px-4 py-1.5 text-body-sm text-primary placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              id="video-search"
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lectures, speakers..."
              type="search"
              value={searchQuery}
            />
          </div>
          <p className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
            {filteredVideos.length} / {videos.length}
          </p>
        </div>
      </div>

      {/* Video Archive Grid */}
      {filteredVideos.length === 0 ? (
        <div className="border border-primary/15 bg-surface-container-low p-space-xl text-center">
          <p className="font-display text-title-md uppercase text-primary">
            No Matching Videos Found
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
          {filteredVideos.map((video, idx) => {
            const isSelected = isStageOpen && activeVideo?.id === video.id;
            return (
              <article
                key={video.id}
                className={`animate-panel-reveal group flex flex-col justify-between border p-space-lg transition-all duration-200 ${
                  isSelected
                    ? "border-primary bg-surface-container-low shadow-sm"
                    : "border-primary/12 bg-surface-container-lowest hover:border-primary/35 hover:bg-surface-container-low"
                }`}
                style={{ animationDelay: `${Math.min(idx, 8) * 50}ms` }}
              >
                <div>
                  <div className="mb-space-sm flex items-center justify-between border-b border-primary/10 pb-space-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-secondary">
                        {video.index_code}
                      </span>
                      <span className="font-display text-[11px] uppercase tracking-wider text-on-surface-variant">
                        {video.category}
                      </span>
                    </div>
                    <span className="rounded-full bg-cream px-2 py-0.5 font-mono text-[11px] text-primary">
                      {video.duration}
                    </span>
                  </div>

                  <h3 className="font-display text-title-md uppercase leading-snug text-primary transition-colors group-hover:text-secondary">
                    {video.title}
                  </h3>

                  <p className="mt-space-xs line-clamp-3 text-body-sm leading-relaxed text-on-surface-variant">
                    {video.description}
                  </p>
                </div>

                <div className="mt-space-lg flex items-center justify-between border-t border-primary/10 pt-space-md">
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-display text-label-xs font-bold uppercase tracking-wider text-primary">
                      {video.speaker_name}
                    </p>
                    <p className="truncate text-[11px] text-on-surface-variant">
                      {video.speaker_title}
                    </p>
                  </div>

                  <button
                    aria-pressed={isSelected}
                    className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 font-display text-label-xs font-semibold uppercase tracking-wider transition-all ${
                      isSelected
                        ? "bg-secondary text-on-secondary"
                        : "bg-primary text-cream hover:bg-secondary hover:text-on-secondary"
                    }`}
                    onClick={() => handleSelectVideo(video.id)}
                    type="button"
                  >
                    <span>{isSelected ? "Playing" : "Watch"}</span>
                    <ArrowForwardIcon className="h-3.5 w-3.5" />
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
