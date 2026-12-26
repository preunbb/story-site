#!/usr/bin/env node
/**
 * Writes one static HTML file per story under share/<id>.html with Open Graph /
 * Twitter Card metadata so crawlers (Discord, Slack, etc.) can preview links.
 *
 * Hash-only reader URLs (#story/<id>/read) are never sent to the server; share
 * pages use real paths that return unique <head> content.
 *
 * Usage:
 *   PREUN_SITE_ORIGIN=https://preunbb.github.io/story-site node scripts/generate-story-share-pages.mjs
 *
 * Default origin matches the public GitHub Pages deployment. Override when
 * publishing elsewhere.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, "..");
const storiesPath = join(repoRoot, "data", "stories.js");
const catalogPath = join(repoRoot, "oe-catalog", "products.js");
const shareOutDir = join(repoRoot, "share");
const OE_SHARE_IMAGE = "assets/brands/overeasy_logo_v2_raw_eggs_minimal.png";
const OE_SHARE_IMAGE_WIDTH = "1536";
const OE_SHARE_IMAGE_HEIGHT = "1024";

const SITE_ORIGIN = (
  process.env.PREUN_SITE_ORIGIN ||
  process.env.SITE_ORIGIN ||
  "https://preunbb.github.io/story-site"
).replace(/\/$/, "");

function loadStories() {
  const src = readFileSync(storiesPath, "utf8");
  return new Function(`
    const window = {};
    ${src}
    return window.DATA_STORIES;
  `)();
}

function loadOverEasyCatalog() {
  const src = readFileSync(catalogPath, "utf8");
  return new Function(`
    const window = {};
    ${src}
    return window.OVER_EASY_CATALOG;
  `)();
}

function escapeAttr(s) {
  if (s == null) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/\r?\n/g, " ");
}

function absoluteCoverUrl(cover) {
  if (!cover) return "";
  const path = String(cover).replace(/^\/+/, "");
  return `${SITE_ORIGIN}/${path}`;
}

function catalogHashForStory(story, chapterOneBased) {
  const catalogId =
    story.catalogRedirectId != null ? story.catalogRedirectId : story.id;
  const id = encodeURIComponent(String(catalogId));
  const comingSoon = story.state === 1 || story.state === "1";
  let url = `${SITE_ORIGIN}/#story/${id}`;
  if (!comingSoon) url += "/read";
  if (
    typeof chapterOneBased === "number" &&
    Number.isFinite(chapterOneBased) &&
    chapterOneBased >= 1
  ) {
    url += `/${Math.floor(chapterOneBased)}`;
  }
  return url;
}

function shareStoryForPage(story, stories) {
  if (story.catalogRedirectId == null) return story;
  return (
    stories.find((s) => String(s.id) === String(story.catalogRedirectId)) ||
    story
  );
}

function buildPageHtml(story) {
  const title = story.title || "Story";
  const description = story.summary || "";
  const readerUrl = catalogHashForStory(story);
  const img = absoluteCoverUrl(story.cover);
  const titleEsc = escapeAttr(title);
  const descEsc = escapeAttr(description);
  const readerEsc = escapeAttr(readerUrl);
  const readerJson = JSON.stringify(readerUrl);
  const imgEsc = escapeAttr(img);
  const refreshUrl = readerUrl.replace(/'/g, "%27");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>${titleEsc}</title>
    <link rel="canonical" href="${readerEsc}" />
    <meta property="og:title" content="${titleEsc}" />
    <meta property="og:description" content="${descEsc}" />
    <meta property="og:image" content="${imgEsc}" />
    <meta property="og:url" content="${readerEsc}" />
    <meta property="og:type" content="article" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${titleEsc}" />
    <meta name="twitter:description" content="${descEsc}" />
    <meta name="twitter:image" content="${imgEsc}" />
    <meta http-equiv="refresh" content='0;url=${refreshUrl}' />
    <script>
      location.replace(${readerJson});
    </script>
  </head>
  <body>
    <p><a href="${readerEsc}">Continue to the story reader…</a></p>
  </body>
</html>
`;
}

function catalogUrl() {
  return `${SITE_ORIGIN}/over-easy-products`;
}

function buildChapterPageHtml(story, chapterShare) {
  const title =
    chapterShare.title ||
    `${story.title || "Story"} — Chapter ${chapterShare.chapter}`;
  const description =
    chapterShare.description || story.summary || "";
  const readerUrl = catalogHashForStory(story, chapterShare.chapter);
  const img = absoluteCoverUrl(chapterShare.cover || story.cover);
  const titleEsc = escapeAttr(title);
  const descEsc = escapeAttr(description);
  const readerEsc = escapeAttr(readerUrl);
  const readerJson = JSON.stringify(readerUrl);
  const imgEsc = escapeAttr(img);
  const refreshUrl = readerUrl.replace(/'/g, "%27");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>${titleEsc}</title>
    <link rel="canonical" href="${readerEsc}" />
    <meta property="og:title" content="${titleEsc}" />
    <meta property="og:description" content="${descEsc}" />
    <meta property="og:image" content="${imgEsc}" />
    <meta property="og:url" content="${readerEsc}" />
    <meta property="og:type" content="article" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${titleEsc}" />
    <meta name="twitter:description" content="${descEsc}" />
    <meta name="twitter:image" content="${imgEsc}" />
    <meta http-equiv="refresh" content='0;url=${refreshUrl}' />
    <script>
      location.replace(${readerJson});
    </script>
  </head>
  <body>
    <p><a href="${readerEsc}">Continue to the story reader…</a></p>
  </body>
</html>
`;
}

function buildOverEasySharePageHtml(catalog) {
  const brand = catalog?.brand ?? {};
  const title = `${brand.name || "Over Easy Technologies"} — Product Catalog`;
  const description =
    brand.tagline ||
    "Over Easy Technologies product catalog — self-defense, medical, and lifestyle hardware.";
  const pageUrl = catalogUrl();
  const img = absoluteCoverUrl(OE_SHARE_IMAGE);
  const titleEsc = escapeAttr(title);
  const descEsc = escapeAttr(description);
  const pageEsc = escapeAttr(pageUrl);
  const pageJson = JSON.stringify(pageUrl);
  const imgEsc = escapeAttr(img);
  const refreshUrl = pageUrl.replace(/'/g, "%27");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>${titleEsc}</title>
    <link rel="canonical" href="${pageEsc}" />
    <meta property="og:title" content="${titleEsc}" />
    <meta property="og:description" content="${descEsc}" />
    <meta property="og:image" content="${imgEsc}" />
    <meta property="og:image:width" content="${OE_SHARE_IMAGE_WIDTH}" />
    <meta property="og:image:height" content="${OE_SHARE_IMAGE_HEIGHT}" />
    <meta property="og:url" content="${pageEsc}" />
    <meta property="og:site_name" content="${escapeAttr(brand.name || "Over Easy Technologies")}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${titleEsc}" />
    <meta name="twitter:description" content="${descEsc}" />
    <meta name="twitter:image" content="${imgEsc}" />
    <meta http-equiv="refresh" content='0;url=${refreshUrl}' />
    <script>
      location.replace(${pageJson});
    </script>
  </head>
  <body>
    <p><a href="${pageEsc}">Continue to the product catalog…</a></p>
  </body>
</html>
`;
}

function main() {
  const stories = loadStories();
  mkdirSync(shareOutDir, { recursive: true });
  const ids = new Set();
  let chapterPages = 0;
  for (const s of stories) {
    if (s == null || s.id == null) continue;
    if (ids.has(s.id)) {
      console.warn(`[share-pages] duplicate story id ${s.id}, skipping duplicate`);
      continue;
    }
    ids.add(s.id);
    const shareStory = shareStoryForPage(s, stories);
    const html = buildPageHtml(shareStory);
    writeFileSync(join(shareOutDir, `${s.id}.html`), html, "utf8");

    if (Array.isArray(s.chapterShares)) {
      for (const chapterShare of s.chapterShares) {
        if (chapterShare == null || chapterShare.chapter == null) continue;
        const chapterHtml = buildChapterPageHtml(shareStory, chapterShare);
        writeFileSync(
          join(shareOutDir, `${s.id}-${chapterShare.chapter}.html`),
          chapterHtml,
          "utf8",
        );
        chapterPages++;
      }
    }
  }

  const catalog = loadOverEasyCatalog();
  const oeHtml = buildOverEasySharePageHtml(catalog);
  writeFileSync(
    join(shareOutDir, "over-easy-products.html"),
    oeHtml,
    "utf8",
  );

  console.log(
    `[share-pages] wrote ${ids.size} story files and ${chapterPages} chapter files to share/ (origin ${SITE_ORIGIN})`,
  );
}

main();
