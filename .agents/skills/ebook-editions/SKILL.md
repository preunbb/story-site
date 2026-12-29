---
name: ebook-editions
description: >-
  Publish the standard 6-copy ebook set for any story (3 variants × EPUB & PDF:
  AI cover + no AI images, AI cover + AI images, no AI cover + no AI images)
  into dist/<id>_<snake_slug>/ with that story's covers and images, or
  individual Andrea & Lucas editions (Full Pair, Part 1, Part 2). Use when
  publishing stories, regenerating ebook bundles, building text-only covers, or
  updating PDF/EPUB variants.
---

# Ebook publishing (6 copies per story)

Every published story produces **6 files** plus covers and story images in `dist/<id>_<snake_slug>/` (example: `dist/1_three_strikes/`):

| Variant | Cover | Inline images | Output files |
| --- | --- | --- | --- |
| `ai-cover-no-ai-images` | AI catalog cover | Stripped | `ai-cover-no-ai-images.{epub,pdf}` |
| `ai-images` | AI catalog cover | Embedded | `ai-images.{epub,pdf}` |
| `no-ai-images` | Zero-AI typographic cover | Stripped | `no-ai-images.{epub,pdf}` |

Also copied into the same folder:

- `covers/cover-ai.jpg` and `covers/cover-text.jpg`
- catalog cover, flip cover, and chapter-heading covers
- `images/` — scene illustrations and any other images used in the story

## Standard commands

```bash
# Publish any catalog story (6 files + covers + images + automatic verification)
npm run publish -- <storyId>
npm run publish -- <storyId> "Custom Title"
npm run publish -- <storyId> --no-password

# Every fully released catalog story, plus Andrea Full Pair, Part 1, and Part 2
npm run publish -- --all

# Andrea & Lucas — all 3 editions × 6 copies = 18 files (full manuscripts, no reader password)
npm run publish:andrea-lucas               # syncs Doc + previews, then builds all 18 files
npm run ebooks:andrea -- --edition=all --variant=all

# Subset builds (fast, parallel)
npm run ebooks:andrea -- --edition=part-1,part-2 --variant=ai-cover-no-ai-images
npm run ebooks:variants -- --story=49 --variant=ai-cover-no-ai-images,no-ai-images --format=epub
```

## Notes

- **Folder names**: `<id>_<title slugified to lowercase snake_case with punctuation stripped>`. Andrea uses `62_andrea_and_lucas`, `43_andrea_and_lucas_part_1`, and `47_andrea_and_lucas_part_2`.
- **Released only for `--all`**: skips coming-soon and unfinished serials. Hidden Andrea parts 43 and 47 still get their own folders.
- **Premium manuscripts**: story 43/47/62 use the full Andrea manuscript; story 49 uses the full Bereavement Counseling manuscript. Default is no reader password.
- **Concurrency**: `build-ebook-editions.mjs` runs covers and renders in parallel (`--concurrency=3` default).
- **Verification**: runs automatically after every build — checks valid `%PDF-` headers, EPUB cover presence, inline scene image counts (`0` on text-only variants), password presence/absence, and zero leftover `[[scene:]]` tags.
- **Andrea & Lucas inline Doc images**: `ai-images` reads `dist/andrea-and-lucas-full-pair/illustrated.md` + `scenes.json` and automatically slices Part 1 (Ch 1–7 + Interlude) and Part 2 (Ch 8–24 + Epilogue).
- **Underlying building blocks**:
  - `scripts/make_cover.py [--text-only]`
  - `scripts/render-story-epub.mjs [--no-images] [--no-password] [--cover=...] [--markdown=...] [--scenes=...]`
  - `scripts/render-story-pdf.mjs [--no-images] [--no-password] [--cover=...] [--markdown=...] [--scenes=...]`
