#!/usr/bin/env node
/*
 * Export a story as one AO3-ready HTML file per markdown chapter (same splits as
 * EPUB / reddit-post-sections). Strips:
 *   - [[scene:…]] illustrations and scene captions
 *   - [[optional:…]] … [[/optional]] gated passages (including checkbox UI text)
 *   - Markdown / HTML images
 *   - Google Docs sync spans (doc-size-*, doc-font-*, etc.)
 *
 * Usage:
 *   node scripts/export-story-ao3.mjs <storyId> [--out=DIR]
 *
 * Default output: dist/ao3/<story-slug>/
 *   01_chapter-slug.html
 *   02_….
 *   manifest.json
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import {
  chapterBlocksToAo3Html,
  chapterTitleToAo3Html,
} from "./lib/ao3-export.mjs";
import { stripOptionalContentMarkdown } from "./lib/optional-content.mjs";
import {
  DEFAULT_OUT_DIR,
  findStory,
  loadStories,
  plainTextFromInlineMarkdown,
  readStoryMarkdownForExport,
  repoRoot,
  slugify,
  splitMarkdownByChapter,
} from "./lib/story-render.mjs";

const ANDREA_PART1_MD = join(
  repoRoot,
  "dist",
  "andrea-and-lucas-parts",
  "part-1.md",
);
const ANDREA_PART2_MD = join(
  repoRoot,
  "dist",
  "andrea-and-lucas-parts",
  "part-2.md",
);
const ANDREA_COMPLETE_MD = join(
  repoRoot,
  "dist",
  "andrea-and-lucas-complete",
  "story.md",
);

function readAo3Markdown(story) {
  const id = Number(story.id);
  if (id === 43 && existsSync(ANDREA_PART1_MD)) {
    return readFileSync(ANDREA_PART1_MD, "utf8");
  }
  if (id === 47 && existsSync(ANDREA_PART2_MD)) {
    return readFileSync(ANDREA_PART2_MD, "utf8");
  }
  if (id === 62 && existsSync(ANDREA_COMPLETE_MD)) {
    return readFileSync(ANDREA_COMPLETE_MD, "utf8");
  }
  try {
    return readStoryMarkdownForExport(id);
  } catch (err) {
    const previewMd = story.previewRead && story.previewRead.md;
    if (previewMd) {
      const previewPath = resolve(repoRoot, previewMd);
      if (existsSync(previewPath)) return readFileSync(previewPath, "utf8");
    }
    throw err;
  }
}

function usage(msg) {
  if (msg) console.error(`error: ${msg}\n`);
  console.error(`Usage: node scripts/export-story-ao3.mjs <storyId> [--out=DIR]`);
  process.exit(2);
}

function parseArgs(argv) {
  let id = null;
  let outDir = null;
  for (const arg of argv) {
    if (arg.startsWith("--out=")) {
      outDir = arg.slice("--out=".length);
    } else if (/^\d+$/.test(arg)) {
      id = Number(arg);
    } else if (!arg.startsWith("--")) {
      usage(`unexpected argument ${JSON.stringify(arg)}`);
    }
  }
  if (id == null || !Number.isFinite(id)) {
    usage("missing or invalid numeric <storyId>");
  }
  return { id, outDir };
}

function sectionSlug(title, fallbackIndex) {
  const raw =
    slugify(plainTextFromInlineMarkdown(title || "")) ||
    `part-${fallbackIndex + 1}`;
  return raw.slice(0, 72) || "section";
}

function main() {
  const { id, outDir: outArg } = parseArgs(process.argv.slice(2));
  const stories = loadStories();
  const story = findStory(stories, id);
  if (!story) usage(`no story found with id ${id}`);

  let markdown;
  try {
    markdown = readAo3Markdown(story);
  } catch (e) {
    console.error(`Could not read story ${story.id} markdown: ${e.message}`);
    process.exit(1);
  }

  markdown = stripOptionalContentMarkdown(markdown);
  const chapters = splitMarkdownByChapter(markdown);
  if (!chapters.length) {
    console.error(`Story ${story.id} has no extractable chapters.`);
    process.exit(1);
  }

  const baseSlug = slugify(story.title) || `story-${story.id}`;
  const outDir =
    outArg != null && outArg.length > 0
      ? resolve(outArg)
      : join(DEFAULT_OUT_DIR, "ao3", baseSlug);

  mkdirSync(outDir, { recursive: true });

  const manifest = {
    storyId: story.id,
    title: story.title,
    summary: story.summary || "",
    chapterCount: chapters.length,
    files: [],
  };

  const n = chapters.length;
  console.log(
    `[export-story-ao3] story ${story.id} "${story.title}" → ${n} chapter file(s) at ${outDir}`,
  );

  for (let i = 0; i < n; i++) {
    const ch = chapters[i];
    const part = i + 1;
    const titlePlain = plainTextFromInlineMarkdown(ch.title || "").trim();
    const titleHtml = chapterTitleToAo3Html(ch.title || "");
    let bodyHtml = chapterBlocksToAo3Html(ch.blocks);
    // Drop chapter-boundary horizontal rules left at the end of each part.
    bodyHtml = bodyHtml.replace(/(\n<hr \/>\n?)+$/i, "").trimEnd();
    const html = titleHtml ? `${titleHtml}\n${bodyHtml}` : bodyHtml;
    const name = `${String(part).padStart(2, "0")}_${sectionSlug(ch.title || "", i)}.html`;
    const path = join(outDir, name);
    writeFileSync(path, `${html}\n`, "utf8");
    manifest.files.push({
      index: part,
      filename: name,
      title: titlePlain || null,
    });
    console.log(`  wrote ${name} (${html.length} bytes)`);
  }

  writeFileSync(
    join(outDir, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
}

main();