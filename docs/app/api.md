# Content API Routes (`app/api/*/route.ts`)

## Overview

Dedicated uncached (`Cache-Control: no-store, max-age=0`, `await connection()`) Next.js App Router `GET` endpoints that serve the exact database-stored content from Supabase without fallback data:

- `GET /api/videos` — Returns published videos from `public.videos`.
- `GET /api/articles` — Returns published articles from `public.articles`.
- `GET /api/books` — Returns published books from `public.books`.
- `GET /api/courses` — Returns published courses from `public.courses`.

## Admin Scope (`?scope=all`)

When `?scope=all` is passed by an authenticated Secretariat Console session (`getAdminSession()`), each endpoint returns all records (`published`, `draft`, `archived`) using `createServerSupabaseClient()`. Unauthenticated `?scope=all` requests return `401 Unauthorized`.

## Response Contract

```json
{
  "items": [...],
  "count": 0
}
```
