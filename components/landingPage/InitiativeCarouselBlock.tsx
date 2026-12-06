"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowForwardIcon } from "../Icons";

export type InitiativeCarouselItem = {
  id: string;
  indexCode: string;
  badge: string;
  title: string;
  subtitle?: string;
  description: string;
  metaLeft: string;
  metaRight?: string;
  highlights?: readonly string[];
  href: string;
};

export type InitiativeCategoryProps = {
  categoryIndex: string;
  categoryLabel: string;
  categoryHref: string;
  ctaLabel: string;
  anchorId: string;
  imageOnRight: boolean;
  items: readonly InitiativeCarouselItem[];
  hasError?: boolean;
};

const AUTO_ADVANCE_MS = 2000;
const SWIPE_THRESHOLD_PX = 40;

/**
 * Interactive single-category showcase for Section 04 (Core Initiatives).
 * - Displays total DB-backed item count
 * - Auto-advances every 2 seconds (pauses on hover/focus or reduced motion)
 * - Supports desktop Prev/Next buttons and mobile horizontal touch swipe
 * - Reveals smoothly on scroll via IntersectionObserver
 */
export default function InitiativeCarouselBlock({
  categoryIndex,
  categoryLabel,
  categoryHref,
  ctaLabel,
  anchorId,
  imageOnRight,
  items,
  hasError = false,
}: InitiativeCategoryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);

  const count = items.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeItem = count > 0 ? items[safeIndex] : null;

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  // Scroll-based reveal via IntersectionObserver
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 2-second auto-advance interval (resets on manual navigation)
  useEffect(() => {
    if (count <= 1 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(goNext, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [count, isPaused, safeIndex, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;

    if (Math.abs(delta) >= SWIPE_THRESHOLD_PX) {
      if (delta > 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const frameClassName = imageOnRight ? "bg-primary-container" : "bg-secondary-container";
  const accentClassName = imageOnRight
    ? "-bottom-3 -right-3 h-2/3 w-2/3 bg-secondary-container"
    : "-bottom-3 -left-3 h-2/3 w-2/3 bg-primary";

  return (
    <article
      ref={sectionRef}
      className={`relative grid grid-cols-1 items-center gap-gutter-desktop scroll-mt-24 transition-all duration-700 ease-out lg:grid-cols-12 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
      id={anchorId}
      onBlur={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Left / Narrative & Controls Column (always first on mobile) */}
      <div className={`order-1 lg:col-span-5 ${imageOnRight ? "lg:order-1" : "lg:order-2"}`}>
        <div className="mb-space-xs flex items-center gap-space-sm">
          <span className="font-display text-label-lg font-bold tracking-widest text-primary">
            {categoryIndex}
          </span>
          <span aria-hidden="true" className="h-px w-6 bg-primary/25" />
          <span className="rounded-full bg-surface-container-low px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-secondary">
            {hasError ? "Unavailable" : `${count} ${count === 1 ? "Item" : "Items"}`}
          </span>
        </div>

        <h3 className="mb-space-sm font-display text-headline-md uppercase tracking-tight text-primary">
          {categoryLabel}
        </h3>

        {hasError ? (
          <div className="flex h-[12.5rem] items-center overflow-hidden border-l-2 border-red-700 bg-red-50/70 p-space-md text-body-sm text-red-900">
            Unable to load {categoryLabel.toLowerCase()} from the database right now. You can still
            visit the dedicated {categoryLabel.toLowerCase()} page directly.
          </div>
        ) : activeItem ? (
          <div className="animate-panel-reveal h-[12.5rem] overflow-hidden" key={activeItem.id}>
            <p className="mb-space-xs truncate font-display text-label-xs font-bold uppercase tracking-widest text-secondary">
              {activeItem.indexCode} • {activeItem.badge}
            </p>
            <p className="mb-space-xs line-clamp-2 min-h-[3.25rem] font-display text-title-md uppercase leading-snug text-primary">
              {activeItem.title}
            </p>
            <p className="line-clamp-3 text-body-md leading-relaxed text-on-surface-variant">
              {activeItem.description}
            </p>
          </div>
        ) : (
          <div className="flex h-[12.5rem] items-start overflow-hidden">
            <p className="text-body-md leading-relaxed text-on-surface-variant">
              No published {categoryLabel.toLowerCase()} are currently available in the catalogue.
            </p>
          </div>
        )}

        {/* Controls Row: Explore CTA + Desktop Prev/Next + Counter */}
        <div className="mt-space-md flex flex-wrap items-center justify-between gap-space-md border-t border-primary/10 pt-space-md">
          <Link
            className="group inline-flex min-h-11 items-center gap-space-sm"
            href={categoryHref}
          >
            <span className="font-display text-label-xs font-bold uppercase tracking-[0.2em] text-primary transition-colors group-hover:text-secondary">
              {ctaLabel} ({count})
            </span>
            <ArrowForwardIcon className="h-3.5 w-3.5 text-primary transition-transform group-hover:translate-x-1 group-hover:text-secondary" />
          </Link>

          {count > 1 ? (
            <div className="flex items-center gap-2">
              <span className="mr-1 font-mono text-[11px] font-bold text-on-surface-variant">
                {String(safeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              <button
                aria-label={`Previous ${categoryLabel} item`}
                className="hidden h-10 w-10 items-center justify-center rounded-full border border-primary/20 bg-surface-container-lowest text-primary transition-colors hover:border-primary hover:bg-primary hover:text-cream md:inline-flex"
                onClick={goPrev}
                type="button"
              >
                <ArrowForwardIcon className="h-3.5 w-3.5 rotate-180" />
              </button>
              <button
                aria-label={`Next ${categoryLabel} item`}
                className="hidden h-10 w-10 items-center justify-center rounded-full border border-primary/20 bg-surface-container-lowest text-primary transition-colors hover:border-primary hover:bg-primary hover:text-cream md:inline-flex"
                onClick={goNext}
                type="button"
              >
                <ArrowForwardIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}
        </div>

        {/* Pagination Dots */}
        {count > 1 ? (
          <div aria-label={`${categoryLabel} slides`} className="mt-space-sm flex items-center gap-1.5" role="tablist">
            {items.map((item, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  aria-label={`View ${item.title}`}
                  aria-selected={isActive}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isActive ? "w-6 bg-primary" : "w-2 bg-primary/20 hover:bg-primary/45"
                  }`}
                  onClick={() => setActiveIndex(idx)}
                  role="tab"
                  type="button"
                />
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Right / Framed Visual Carousel Card (always second on mobile) */}
      <div
        className={`order-2 lg:col-span-7 ${imageOnRight ? "lg:order-2" : "lg:order-1"}`}
        onTouchEnd={handleTouchEnd}
        onTouchStart={handleTouchStart}
      >
        <div className={`relative w-full p-2.5 sm:p-4 ${frameClassName}`}>
          <div
            aria-hidden="true"
            className={`absolute -z-10 hidden sm:block ${accentClassName}`}
          />

          {hasError ? (
            <div className="flex h-[23rem] w-full flex-col items-center justify-center bg-surface-container-lowest p-space-xl text-center ring-1 ring-primary/10 sm:h-[24rem] lg:h-[25rem]">
              <p className="font-display text-label-xs font-bold uppercase tracking-widest text-red-700">
                Database Connection Issue
              </p>
              <p className="mt-space-xs max-w-sm text-body-sm text-on-surface-variant">
                Could not retrieve {categoryLabel.toLowerCase()} at this moment.
              </p>
            </div>
          ) : activeItem ? (
            <div
              className="animate-panel-reveal flex h-[23rem] flex-col justify-between overflow-hidden bg-primary p-space-lg text-cream shadow-md ring-1 ring-primary/10 sm:h-[24rem] sm:p-space-xl lg:h-[25rem]"
              key={activeItem.id}
            >
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-cream/15 pb-space-sm">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 rounded-full bg-gold px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
                    {activeItem.indexCode}
                  </span>
                  <span className="truncate font-display text-label-xs uppercase tracking-[0.18em] text-secondary-container">
                    {activeItem.badge}
                  </span>
                </div>
                {activeItem.metaRight ? (
                  <span className="shrink-0 font-mono text-xs text-cream/75">{activeItem.metaRight}</span>
                ) : null}
              </div>

              <div className="my-space-md min-h-0 flex-1 overflow-hidden">
                <h4 className="line-clamp-2 font-display text-headline-sm uppercase leading-tight text-cream sm:text-headline-md">
                  {activeItem.title}
                </h4>
                {activeItem.subtitle ? (
                  <p className="mt-space-xs line-clamp-2 font-serif text-lg italic text-cream/85">
                    {activeItem.subtitle}
                  </p>
                ) : null}
                {activeItem.highlights && activeItem.highlights.length > 0 ? (
                  <ul className="mt-space-md space-y-1.5 border-t border-cream/15 pt-space-sm text-body-sm text-cream/85">
                    {activeItem.highlights.slice(0, 3).map((hl) => (
                      <li key={hl} className="flex items-start gap-2">
                        <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                        <span className="line-clamp-1">{hl}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-cream/15 pt-space-sm">
                <span className="min-w-0 truncate font-display text-label-xs uppercase tracking-wider text-cream/80">
                  {activeItem.metaLeft}
                </span>
                <Link
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-cream px-4 font-display text-label-xs font-semibold uppercase tracking-wider text-primary transition-colors hover:bg-secondary-container"
                  href={activeItem.href}
                >
                  <span>Open</span>
                  <ArrowForwardIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex h-[23rem] w-full flex-col items-center justify-center bg-surface-container-lowest p-space-xl text-center ring-1 ring-primary/10 sm:h-[24rem] lg:h-[25rem]">
              <p className="font-display text-label-xs font-bold uppercase tracking-widest text-secondary">
                {`${categoryLabel} // In Curation`}
              </p>
              <p className="mt-space-xs font-display text-title-md uppercase text-primary">
                No Published {categoryLabel}
              </p>
              <p className="mt-1 max-w-sm text-body-sm text-on-surface-variant">
                Published {categoryLabel.toLowerCase()} from the Secretariat Console will appear here
                automatically.
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
