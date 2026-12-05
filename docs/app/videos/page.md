# Videos Page (`/videos`)

## Overview

The `/videos` route hosts RIOSTAK's open audiovisual screening archive of lectures, somatic praxis demonstrations, and symposium recordings.

## Data Flow

- `app/videos/page.tsx` streams published video records via `getPublishedVideos()` from `app/actions/videoActions.ts`, falling back to `INITIAL_SEED_VIDEOS` in `utils/videoTypes.ts` when Supabase is empty or unreachable.
- Renders `VideoCatalogSection` (`components/videos/VideoCatalogSection.tsx`) with an interactive 16:9 YouTube screening stage (`getYoutubeEmbedUrl`), category filters, search, and key takeaways.
