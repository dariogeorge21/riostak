# Books Page (`/books`)

## Overview

The `/books` route presents RIOSTAK's bibliographic catalogue of institute editions, foundational texts, and recommended volumes.

## Data Flow

- `app/books/page.tsx` streams published book records via `getPublishedBooks()` from `app/actions/bookActions.ts`, falling back to `INITIAL_SEED_BOOKS` in `utils/bookTypes.ts`.
- Renders `BookCatalogSection` (`components/books/BookCatalogSection.tsx`) with shelf category filters, search, architectural book cards, and an expandable book dossier drawer.
