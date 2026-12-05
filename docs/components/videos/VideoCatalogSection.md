# `components/videos/VideoCatalogSection.tsx`

Client component providing the interactive screening room and archive grid for `/videos`.

## Features
- **Featured Screening Stage:** 16:9 privacy-enhanced YouTube embed (`youtube-nocookie.com`) via `getYoutubeEmbedUrl`, accompanied by speaker metadata, duration, description, and key takeaways.
- **Category & Search Filtering:** Filter by video category (`Lectures`, `Somatic Praxis`, `Symposiums`, etc.) and search by title, description, or speaker.
- **Archive Grid:** Selecting any card updates the active screening stage and scrolls smoothly to `#screening-stage`.
