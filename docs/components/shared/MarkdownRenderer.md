# `components/shared/MarkdownRenderer.tsx`

Rich markdown rendering component shared between `RichMarkdownEditor.tsx` (in `/manage`) and `ArticleCatalogSection.tsx` (in `/articles`).

## Features
- Sanitized AST-based rendering derived from `parseMarkdownBlocks` in `utils/markdown.ts`.
- Supports `fontMode` (`"serif" | "sans"`) and `sizeMode` (`"sm" | "md" | "lg"`).
- Code blocks, blockquotes, callouts, GFM tables, heading hierarchies with anchor IDs, ordered/unordered/task lists, and external link formatting.
