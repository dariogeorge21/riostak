# `components/landingPage/Initiatives.tsx` & `InitiativeCarouselBlock.tsx`

Core Initiatives (`#initiatives`, Section 04): showcases all four DB-backed content categories in strict sequence:
1. **01 Videos** (`/videos`)
2. **02 Articles** (`/articles`)
3. **03 Books** (`/books`)
4. **04 Courses** (`/courses`)

## Features
- **Independent Suspense Streaming & Skeletons:** Each category streams independently with `CategoryInitiativeSkeleton` so one category's error or empty state never blocks the others.
- **2-Second Auto-Advance Carousel:** Displays total DB item count and cycles through items one by one every `2000ms` (pauses on hover/focus and respects `prefers-reduced-motion`).
- **Manual Navigation:** Desktop Previous/Next buttons, pagination dots, and mobile horizontal touch-swipe (`40px` threshold).
- **Scroll Reveal:** Uses `IntersectionObserver` for subtle entrance animation.
