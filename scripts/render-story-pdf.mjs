#!/usr/bin/env node
/*
 * Renders a single story's reader output to a self-contained PDF using the
 * same Markdown -> HTML conversion the in-browser reader does (mirrored
 * from script.js' storyMarkdownToSafeHtml; shared via lib/story-render.mjs)
 * and printed via headless Google Chrome.
 *
 * Usage:
 *   node scripts/render-story-pdf.mjs --all
 *   node scripts/render-story-pdf.mjs [storyId] [--out=path.pdf]
 *                                       [--title="..."] [--no-images]
 *                                       [--no-password]
 *                                       [--cover=path/to/cover.jpg]
 *                                       [--markdown=path.md]
 *                                       [--scenes=path.json]
 *
 * --all writes a text-only PDF of each story's public prose (the same
 * markdown the site reader shows, including preview extracts and
 * chaptersToPublish) to assets/ebooks/<id>.pdf, plus data/ebooks.js.
 * Those files omit paywalled manuscripts and reader passwords. Each PDF
 * uses the titled cover (catalog art, title, "Preun BB").
 *
 * Defaults to story id 1 (Three Strikes). Story id 43 (Andrea and Lucas) reads
 * the full manuscript from dist/andrea-and-lucas-complete/story.md (synced from
 * the canonical Google Doc via `npm run sync:andrea-complete`). Story id 49
 * (Bereavement Counseling) reads dist/bereavement-counseling/story.md (via
 * `npm run sync:bereavement`). Unless --out is set, writes a text-only PDF
 * and a text-only EPUB, both with the story cover, plus a plain cover JPEG:
 *   dist/<slug>.pdf
 *   dist/<slug>.epub
 *   dist/covers/<slug>.jpg
 *
 * With --out=, renders a single PDF to that path. Omit --no-images on that
 * path to embed scene illustrations.
 *
 * Story 43 (full Andrea and Lucas manuscript) and story 49 (Bereavement
 * Counseling) print "Online reader password: …" on the contents page, using
 * ANDREA_LUCAS_READER_PASSWORD and BEREAVEMENT_READER_PASSWORD from .env.local.
 */

import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  unlinkSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { loadEnvLocal } from "./lib/load-env-local.mjs";
import {
  coverFromAbsolutePath,
  findStoryCover,
  titledCoverForStory,
} from "./lib/epub-shared.mjs";
import {
  loadStories,
  findStory,
  readStoryMarkdownForExport,
  storyForExport,
  repoRoot,
  ANDREA_LUCAS_COMPLETE_STORY_ID,
  BEREAVEMENT_COUNSELING_STORY_ID,
  slugify,
  escapeHtml,
  plainTextFromInlineMarkdown,
  storyMarkdownToSafeHtml,
  truncateMarkdownToPublishedChapters,
  extractChapters,
  makePdfSceneRenderer,
  PDF_SCENE_FIGURE_CSS,
  PDF_END_PAGE_CSS,
  PDF_PRINT_PALETTE,
  DOC_FONT_CSS,
  buildEndPageHtml,
  DEFAULT_OUT_DIR,
} from "./lib/story-render.mjs";
import { redactPasswordChapterBodies } from "./lib/password-chapters.mjs";

const READER_OPTS = {
  linkClass: "story-reader-inline-link",
  dividerClass: "story-reader-divider",
};

const CHROME_CANDIDATES = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];

function parseArgs(argv) {
  const out = {
    id: 1,
    output: null,
    title: null,
    noImages: false,
    noPassword: false,
    all: false,
    cover: null,
    markdown: null,
    scenes: null,
  };
  for (const arg of argv) {
    if (arg === "--all") {
      out.all = true;
    } else if (arg.startsWith("--out=")) {
      out.output = arg.slice("--out=".length);
    } else if (arg.startsWith("--title=")) {
      out.title = arg.slice("--title=".length);
    } else if (arg.startsWith("--cover=")) {
      out.cover = arg.slice("--cover=".length);
    } else if (arg.startsWith("--markdown=")) {
      out.markdown = arg.slice("--markdown=".length);
    } else if (arg.startsWith("--scenes=")) {
      out.scenes = arg.slice("--scenes=".length);
    } else if (arg === "--no-images" || arg === "--text-only") {
      out.noImages = true;
    } else if (arg === "--no-password") {
      out.noPassword = true;
    } else if (/^\d+$/.test(arg)) {
      out.id = Number(arg);
    } else if (!arg.startsWith("--")) {
      const n = Number(arg);
      if (!Number.isNaN(n)) out.id = n;
    }
  }
  return out;
}

function findChrome() {
  for (const path of CHROME_CANDIDATES) {
    try {
      readFileSync(path);
      return path;
    } catch {
      /* not present */
    }
  }
  throw new Error(
    "Could not find Google Chrome / Chromium. Install Chrome or set CHROME_BIN.",
  );
}

/* ---------- HTML document wrapping ---------- */

function buildTocHtml({ title, chapters, readerPassword }) {
  if (!chapters || !chapters.length) return "";
  const passwordHtml = readerPassword
    ? `<p class="toc-password">Online reader password: ${escapeHtml(readerPassword)}</p>`
    : "";
  let topNum = 0;
  const items = chapters
    .map((ch) => {
      const linkTitle = escapeHtml(plainTextFromInlineMarkdown(ch.title));
      const href = "#" + ch.id;
      topNum += 1;
      return (
        `<li class="toc-item toc-item--h2">` +
        `<span class="toc-num">${topNum}.</span>` +
        `<a class="toc-link" href="${href}">${linkTitle}</a>` +
        `<span class="toc-leader" aria-hidden="true"></span>` +
        `</li>`
      );
    })
    .join("\n      ");

  return `  <section class="toc-page">
    <p class="toc-eyebrow">Contents</p>
    <h1 class="toc-title">${title}</h1>
    ${passwordHtml}
    <hr class="toc-flourish" />
    <ol class="toc-list">
      ${items}
    </ol>
  </section>`;
}

function readerPasswordForStory(story) {
  const id = Number(story.id);
  if (id === ANDREA_LUCAS_COMPLETE_STORY_ID) {
    const password = process.env.ANDREA_LUCAS_READER_PASSWORD?.trim();
    if (!password) {
      console.error(
        "ANDREA_LUCAS_READER_PASSWORD is not set. Add it to .env.local.",
      );
      process.exit(1);
    }
    return password;
  }
  if (id === BEREAVEMENT_COUNSELING_STORY_ID) {
    const password = process.env.BEREAVEMENT_READER_PASSWORD?.trim();
    if (!password) {
      console.error(
        "BEREAVEMENT_READER_PASSWORD is not set. Add it to .env.local.",
      );
      process.exit(1);
    }
    return password;
  }
  return null;
}

function buildCoverHtml(coverSrc) {
  if (!coverSrc) return "";
  const src = escapeHtml(pathToFileURL(coverSrc).href);
  return `  <section class="cover-page">\n    <img src="${src}" alt="" />\n  </section>\n`;
}

function buildHtmlDocument({ story, bodyHtml, chapters, readerPassword, coverSrc }) {
  const palette = PDF_PRINT_PALETTE;
  const title = escapeHtml(story.title);
  const coverHtml = buildCoverHtml(coverSrc);
  const tocHtml = buildTocHtml({ title, chapters, readerPassword });
  const endHtml = buildEndPageHtml();

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${title}</title>
<style>
  @page {
    size: Letter;
    margin: 0.85in 0.75in;
  }
  ${
    coverHtml
      ? `@page :first { margin: 0; }`
      : ""
  }
  :root {
    --bg: ${palette.bg};
    --ink: ${palette.ink};
    --ink-muted: ${palette.inkMuted};
    --red: ${palette.red};
    --red-bright: ${palette.redBright};
    --red-dim: ${palette.redDim};
    --border: ${palette.border};
  }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--bg);
    color: var(--ink);
    font-family: "Manrope", system-ui, -apple-system, "Segoe UI", sans-serif;
    font-size: 11pt;
    line-height: 1.6;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .cover-page {
    width: 8.5in;
    height: 11in;
    margin: 0;
    padding: 0;
    page-break-after: always;
    break-after: page;
    overflow: hidden;
    background: #fff;
  }
  .cover-page img {
    width: 8.5in;
    height: 11in;
    object-fit: contain;
    object-position: center;
    display: block;
  }
  article.story-reader-article {
    max-width: 6.25in;
    margin: 0 auto;
    color: var(--ink);
  }
  .story-reader-article h2 {
    font-size: 18pt;
    font-weight: 600;
    margin: 0 0 0.25in;
    letter-spacing: 0.02em;
    line-height: 1.25;
    color: var(--ink);
    page-break-before: always;
    page-break-after: avoid;
  }
  .story-reader-article h3 {
    font-size: 14pt;
    font-weight: 600;
    margin: 0.3in 0 0.12in;
    line-height: 1.3;
    color: var(--ink);
    page-break-before: always;
    page-break-after: avoid;
  }
  .story-reader-article p {
    margin: 0 0 0.14in;
    orphans: 3;
    widows: 3;
  }
  .story-reader-article .story-reader-divider {
    border: 0;
    height: 1px;
    margin: 0.35in auto;
    width: 60%;
    background: linear-gradient(
      90deg,
      transparent 0%,
      var(--red-dim) 18%,
      var(--red-dim) 82%,
      transparent 100%
    );
  }
  .toc-page {
    page-break-after: always;
    max-width: 5.75in;
    margin: 0 auto;
    padding-top: 0.4in;
  }
  .toc-page .toc-eyebrow {
    font-size: 10pt;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--ink-muted);
    margin: 0 0 0.18in;
    text-align: center;
  }
  .toc-page .toc-title {
    font-size: 26pt;
    font-weight: 700;
    margin: 0 0 0.28in;
    letter-spacing: 0.01em;
    color: var(--ink);
    text-align: center;
    line-height: 1.2;
  }
  .toc-page .toc-password {
    font-size: 12pt;
    text-align: center;
    margin: 0 0 0.35in;
    color: var(--ink);
  }
  .toc-page .toc-flourish {
    border: 0;
    height: 1px;
    margin: 0 auto 0.45in;
    width: 35%;
    background: linear-gradient(
      90deg,
      transparent 0%,
      var(--red-dim) 18%,
      var(--red-dim) 82%,
      transparent 100%
    );
  }
  .toc-page .toc-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .toc-page .toc-item {
    display: flex;
    align-items: baseline;
    gap: 0.45em;
    padding: 0.07in 0;
    line-height: 1.35;
  }
  .toc-page .toc-num {
    color: var(--ink-muted);
    font-variant-numeric: tabular-nums;
    flex-shrink: 0;
    min-width: 1.6em;
    text-align: right;
  }
  .toc-page .toc-link {
    color: var(--ink);
    text-decoration: none;
    font-size: 12pt;
    font-weight: 500;
  }
  .toc-page .toc-leader {
    flex: 1;
    align-self: end;
    margin: 0 0.2em 0.18em;
    height: 0;
    border-bottom: 1px dotted var(--ink-muted);
    opacity: 0.6;
  }
  .story-reader-article em { font-style: italic; }
  .story-reader-article strong { font-weight: 700; }
  .story-reader-article .story-reader-inline-link {
    color: var(--red-bright);
    text-decoration: underline;
    text-underline-offset: 0.12em;
  }
${PDF_SCENE_FIGURE_CSS}
${DOC_FONT_CSS}
${PDF_END_PAGE_CSS}
</style>
</head>
<body>
${coverHtml}${tocHtml}
  <article class="story-reader-article">
${bodyHtml}
  </article>
${endHtml}
</body>
</html>`;
}

/* ---------- main ---------- */

function coverSrcForPdf(story, coverArg) {
  if (coverArg) {
    const abs = resolve(repoRoot, coverArg);
    const desc = coverFromAbsolutePath(abs);
    if (!desc) {
      throw new Error(`Cover image not found or unsupported: ${abs}`);
    }
    return desc.src;
  }
  try {
    const titled = titledCoverForStory(story);
    if (titled) return titled.src;
  } catch (e) {
    console.error(`Could not build the titled cover: ${e.message}`);
  }
  const raw = findStoryCover(story);
  return raw ? raw.src : null;
}

/** Public reader prose. Skips paywalled full manuscripts. */
function publicMarkdownForStory(story) {
  const rel =
    story.previewRead && story.previewRead.md
      ? story.previewRead.md
      : `assets/stories/${story.id}.md`;
  const abs = join(repoRoot, rel);
  if (!existsSync(abs)) return null;
  let markdown = readFileSync(abs, "utf8");
  if (Array.isArray(story.passwordChapters) && story.passwordChapters.length) {
    markdown = redactPasswordChapterBodies(
      markdown,
      story.passwordChapters.map((gate) => gate.chapter),
    ).markdown;
  }
  const max = story.chaptersToPublish;
  if (typeof max === "number" && Number.isFinite(max) && max >= 1) {
    markdown = truncateMarkdownToPublishedChapters(markdown, max);
  }
  return markdown;
}

function renderPdf({ story, markdown, outPath, noImages, readerPassword, coverSrc }) {
  const imageMode = noImages ? "strip" : "embed";
  const bodyHtml = storyMarkdownToSafeHtml(markdown, {
    ...READER_OPTS,
    plainHeadings: true,
    sceneRenderer: makePdfSceneRenderer(story, { imageMode }),
  });
  const chapters = extractChapters(markdown);
  const html = buildHtmlDocument({
    story,
    bodyHtml,
    chapters,
    readerPassword,
    coverSrc: coverSrc || coverSrcForPdf(story, null),
  });

  const resolvedOut = resolve(outPath);
  mkdirSync(dirname(resolvedOut), { recursive: true });

  const tempHtmlPath = join(
    tmpdir(),
    `story-${story.id}-${imageMode}-${Date.now()}.html`,
  );
  writeFileSync(tempHtmlPath, html, "utf8");

  const chrome = process.env.CHROME_BIN || findChrome();
  const label = noImages ? "text-only" : "illustrated";
  console.log(`Rendering "${story.title}" (${label}) -> ${resolvedOut}`);
  const result = spawnSync(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--no-pdf-header-footer",
      "--virtual-time-budget=10000",
      `--print-to-pdf=${resolvedOut}`,
      `file://${tempHtmlPath}`,
    ],
    { stdio: "inherit" },
  );

  try {
    unlinkSync(tempHtmlPath);
  } catch {
    /* ignore */
  }

  if (result.status !== 0) {
    throw new Error(`Chrome exited with status ${result.status}`);
  }
  console.log(`Wrote ${resolvedOut}`);
}

const CATALOG_PDF_DIR = join(repoRoot, "assets", "ebooks");

function renderCatalogPdfs() {
  const stories = loadStories();
  mkdirSync(CATALOG_PDF_DIR, { recursive: true });
  const ids = [];
  const skipped = [];
  for (const story of stories) {
    const markdown = publicMarkdownForStory(story);
    if (!markdown || !markdown.trim()) {
      skipped.push(story.id);
      console.error(`Skipping story ${story.id} (${story.title}): no public prose`);
      continue;
    }
    const outPath = join(CATALOG_PDF_DIR, `${story.id}.pdf`);
    try {
      renderPdf({
        story,
        markdown,
        outPath,
        noImages: true,
        readerPassword: null,
        coverSrc: coverSrcForPdf(story),
      });
      ids.push(story.id);
    } catch (e) {
      console.error(`Story ${story.id} failed: ${e.message}`);
    }
  }
  const manifest =
    "window.DATA_EBOOKS = " + JSON.stringify(ids) + ";\n";
  writeFileSync(join(repoRoot, "data", "ebooks.js"), manifest, "utf8");
  console.log(
    `Catalog PDFs: ${ids.length} written, ${skipped.length} skipped (${skipped.join(", ") || "none"})`,
  );
  if (!ids.length) process.exit(1);
}

function main() {
  loadEnvLocal(repoRoot);
  const args = parseArgs(process.argv.slice(2));
  if (args.all) {
    console.error(
      "Catalog PDFs in assets/ebooks are retired. Use `npm run publish -- --all` to build dist/<id>_<slug>/ folders.",
    );
    process.exit(1);
  }
  const stories = loadStories();
  const baseStory = findStory(stories, args.id);
  if (!baseStory) {
    console.error(`No story with id ${args.id} in data/stories.js`);
    process.exit(1);
  }

  const story = storyForExport(baseStory, stories, {
    titleOverride: args.title,
  });
  if (args.scenes) {
    const scenesPath = resolve(repoRoot, args.scenes);
    const extra = JSON.parse(readFileSync(scenesPath, "utf8"));
    if (!Array.isArray(extra)) {
      console.error(`--scenes file must be a JSON array: ${scenesPath}`);
      process.exit(1);
    }
    story.scenes = extra;
  }

  let markdown;
  try {
    markdown = args.markdown
      ? readFileSync(resolve(repoRoot, args.markdown), "utf8")
      : readStoryMarkdownForExport(story.id);
  } catch (e) {
    console.error(`Could not read story ${story.id} markdown: ${e.message}`);
    if (story.id === ANDREA_LUCAS_COMPLETE_STORY_ID) {
      console.error("Run `npm run sync:andrea-complete` first.");
    } else if (story.id === BEREAVEMENT_COUNSELING_STORY_ID) {
      console.error("Run `npm run sync:bereavement` first.");
    } else {
      console.error(`Run \`npm run sync -- --only=${story.id}\` first.`);
    }
    process.exit(1);
  }

  const slug = slugify(story.title);
  const readerPassword = args.noPassword ? null : readerPasswordForStory(story);
  let exportCoverSrc;
  try {
    exportCoverSrc = coverSrcForPdf(story, args.cover);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }

  // --out renders a PDF only, so the EPUB step never runs. renderPdf still
  // writes the titled cover JPEG under dist/covers/.
  if (args.output) {
    try {
      renderPdf({
        story,
        markdown,
        outPath: args.output,
        noImages: args.noImages,
        readerPassword,
        coverSrc: exportCoverSrc,
      });
    } catch (e) {
      console.error(e.message);
      process.exit(1);
    }
    return;
  }

  try {
    renderPdf({
      story,
      markdown,
      outPath: join(DEFAULT_OUT_DIR, `${slug}.pdf`),
      noImages: true,
      readerPassword,
      coverSrc: exportCoverSrc,
    });
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }

  const epubScript = join(repoRoot, "scripts", "render-story-epub.mjs");
  const epubPath = join(DEFAULT_OUT_DIR, `${slug}.epub`);
  const epubArgs = [
    epubScript,
    String(story.id),
    `--title=${story.title}`,
    "--no-images",
    `--out=${epubPath}`,
  ];
  if (args.cover) {
    epubArgs.push(`--cover=${args.cover}`);
  }
  if (args.noPassword) {
    epubArgs.push("--no-password");
  }
  const epub = spawnSync(
    process.execPath,
    epubArgs,
    { cwd: repoRoot, stdio: "inherit" },
  );
  if (epub.status !== 0) {
    process.exit(epub.status || 1);
  }
}

main();
