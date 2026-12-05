# Articles Page (`/articles`)

## Overview

The `/articles` route hosts RIOSTAK's open-access editorial journal featuring research briefs, essays, and commentary.

## Data Flow

- `app/articles/page.tsx` streams published article records via `getPublishedArticles()` from `app/actions/articleActions.ts`, falling back to `INITIAL_SEED_ARTICLES` in `utils/articleTypes.ts`.
- Renders `ArticleCatalogSection` (`components/articles/ArticleCatalogSection.tsx`) with category filters, search, and an expandable inline reader powered by `components/shared/MarkdownRenderer.tsx`.
