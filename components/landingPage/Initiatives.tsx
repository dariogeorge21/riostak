import { Suspense } from "react";
import { connection } from "next/server";
import type { ArticleItem } from "@/utils/articleTypes";
import type { BookItem } from "@/utils/bookTypes";
import type { CourseItem } from "@/utils/courseTypes";
import { createPublicSupabaseClient } from "@/utils/supabase/server";
import type { VideoItem } from "@/utils/videoTypes";
import InitiativeCarouselBlock, {
  type InitiativeCarouselItem,
} from "./InitiativeCarouselBlock";

function CategoryInitiativeSkeleton({ imageOnRight }: { imageOnRight: boolean }) {
  return (
    <div
      aria-busy="true"
      className="grid grid-cols-1 items-center gap-gutter-desktop animate-pulse lg:grid-cols-12"
    >
      <div className={`order-1 space-y-4 lg:col-span-5 ${imageOnRight ? "lg:order-1" : "lg:order-2"}`}>
        <div className="flex items-center gap-3">
          <div className="h-5 w-8 rounded bg-primary/10" />
          <div className="h-5 w-24 rounded-full bg-primary/10" />
        </div>
        <div className="h-9 w-48 rounded bg-primary/10" />
        <div className="h-4 w-36 rounded bg-primary/10" />
        <div className="h-20 w-full rounded bg-primary/5" />
        <div className="flex items-center justify-between border-t border-primary/10 pt-4">
          <div className="h-5 w-36 rounded bg-primary/10" />
          <div className="flex gap-2">
            <div className="h-10 w-10 rounded-full bg-primary/10" />
            <div className="h-10 w-10 rounded-full bg-primary/10" />
          </div>
        </div>
      </div>

      <div className={`order-2 lg:col-span-7 ${imageOnRight ? "lg:order-2" : "lg:order-1"}`}>
        <div className="h-[23rem] w-full rounded-xs bg-primary/10 p-4 sm:h-[24rem] lg:h-[25rem]" />
      </div>
    </div>
  );
}

async function LiveVideosInitiative() {
  await connection();
  let items: InitiativeCarouselItem[] = [];
  let hasError = false;

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      hasError = true;
    } else {
      items = ((data ?? []) as VideoItem[]).map((v) => ({
        id: v.id,
        indexCode: v.index_code,
        badge: v.category,
        title: v.title,
        description: v.description,
        metaLeft: `${v.speaker_name} — ${v.speaker_title}`,
        metaRight: v.duration,
        highlights: v.key_takeaways,
        href: "/videos",
      }));
    }
  } catch {
    hasError = true;
  }

  return (
    <InitiativeCarouselBlock
      anchorId="learn"
      categoryHref="/videos"
      categoryIndex="01"
      categoryLabel="Videos"
      ctaLabel="Explore Videos"
      hasError={hasError}
      imageOnRight={true}
      items={items}
    />
  );
}

async function LiveArticlesInitiative() {
  await connection();
  let items: InitiativeCarouselItem[] = [];
  let hasError = false;

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("status", "published")
      .order("index_code", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      hasError = true;
    } else {
      items = ((data ?? []) as ArticleItem[]).map((a) => ({
        id: a.id,
        indexCode: a.index_code,
        badge: a.category,
        title: a.title,
        subtitle: a.excerpt,
        description: a.excerpt,
        metaLeft: `${a.author_name} — ${a.author_title}`,
        metaRight: a.reading_time,
        href: `/articles#article-${a.slug}`,
      }));
    }
  } catch {
    hasError = true;
  }

  return (
    <InitiativeCarouselBlock
      anchorId="articles-initiative"
      categoryHref="/articles"
      categoryIndex="02"
      categoryLabel="Articles"
      ctaLabel="Explore Articles"
      hasError={hasError}
      imageOnRight={false}
      items={items}
    />
  );
}

async function LiveBooksInitiative() {
  await connection();
  let items: InitiativeCarouselItem[] = [];
  let hasError = false;

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      hasError = true;
    } else {
      items = ((data ?? []) as BookItem[]).map((b) => ({
        id: b.id,
        indexCode: b.index_code,
        badge: b.category,
        title: b.title,
        subtitle: b.subtitle,
        description: b.synopsis,
        metaLeft: `${b.author} — ${b.publisher}`,
        metaRight: `${b.publication_year} • ${b.page_count}p`,
        highlights: b.key_takeaways,
        href: "/books",
      }));
    }
  } catch {
    hasError = true;
  }

  return (
    <InitiativeCarouselBlock
      anchorId="library"
      categoryHref="/books"
      categoryIndex="03"
      categoryLabel="Books"
      ctaLabel="Explore Books"
      hasError={hasError}
      imageOnRight={true}
      items={items}
    />
  );
}

async function LiveCoursesInitiative() {
  await connection();
  let items: InitiativeCarouselItem[] = [];
  let hasError = false;

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true });

    if (error) {
      hasError = true;
    } else {
      items = ((data ?? []) as CourseItem[]).map((c) => ({
        id: c.id,
        indexCode: c.index_code,
        badge: c.tags,
        title: c.title,
        subtitle: c.subtitle,
        description: c.body,
        metaLeft: c.format,
        metaRight: c.caption,
        highlights: c.syllabus_highlights,
        href: `/courses#${c.slug || c.id}`,
      }));
    }
  } catch {
    hasError = true;
  }

  return (
    <InitiativeCarouselBlock
      anchorId="research"
      categoryHref="/courses"
      categoryIndex="04"
      categoryLabel="Courses"
      ctaLabel="Explore Courses"
      hasError={hasError}
      imageOnRight={false}
      items={items}
    />
  );
}

/**
 * Section 04: Core Initiatives.
 * Showcases all four DB-backed content categories in strict sequence:
 * 01 Videos -> 02 Articles -> 03 Books -> 04 Courses.
 */
export default function Initiatives() {
  return (
    <section
      aria-labelledby="initiatives-heading"
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-space-3xl px-margin py-space-3xl lg:px-margin-desktop"
      id="initiatives"
    >
      <div className="flex items-center justify-between border-b border-primary/15 pb-space-md">
        <div className="flex items-center gap-space-xs">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-secondary" />
          <h2
            className="font-display text-label-md uppercase text-primary"
            id="initiatives-heading"
          >
            04 // Core Initiatives
          </h2>
        </div>
        <p className="hidden font-display text-label-xs uppercase text-on-surface-variant sm:block">
          {"// Videos • Articles • Books • Courses"}
        </p>
      </div>

      <div className="flex flex-col divide-y divide-primary/15">
        {/* 1. Videos */}
        <div className="pb-space-2xl lg:pb-space-3xl">
          <Suspense fallback={<CategoryInitiativeSkeleton imageOnRight={true} />}>
            <LiveVideosInitiative />
          </Suspense>
        </div>

        {/* 2. Articles */}
        <div className="py-space-2xl lg:py-space-3xl">
          <Suspense fallback={<CategoryInitiativeSkeleton imageOnRight={false} />}>
            <LiveArticlesInitiative />
          </Suspense>
        </div>

        {/* 3. Books */}
        <div className="py-space-2xl lg:py-space-3xl">
          <Suspense fallback={<CategoryInitiativeSkeleton imageOnRight={true} />}>
            <LiveBooksInitiative />
          </Suspense>
        </div>

        {/* 4. Courses */}
        <div className="pt-space-2xl lg:pt-space-3xl">
          <Suspense fallback={<CategoryInitiativeSkeleton imageOnRight={false} />}>
            <LiveCoursesInitiative />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
