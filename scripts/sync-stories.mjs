#!/usr/bin/env node
/*
 * Pulls every story listed in data/stories.js from its published Google Doc
 * URL, extracts the document body, converts it to Markdown, and writes it to
 * assets/stories/<id>.md. Run via `npm run sync` whenever a story's source
 * Google Doc has been edited.
 *
 * Unreleased stories omit `driveUrl` from stories.js. Sync still finds them
 * via gitignored `dist/drive_doc_ids.json` (`publish_url`) or
 * `STORY_<id>_PUBLISH_URL` in `.env.local`.
 *
 * Stories with `compileFromSeries` have no Doc of their own. After the
 * individual sync, each one is rebuilt from the current members of that
 * series (see scripts/lib/compile-series.mjs). Syncing a member, or the
 * collection id itself, rebuilds the collection.
 */

import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  unlinkSync,
  existsSync,
} from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";
import { createContext, Script } from "node:vm";
import {
  makeTurndown,
  fetchMarkdownFromPublishUrl,
} from "./lib/published-doc-markdown.mjs";
import { extractChapterRange } from "./lib/andrea-lucas-export.mjs";
import { countWords } from "./lib/count-words.mjs";
import {
  applyCompilationCatalogFields,
  assertCoverIdentifiers,
  buildCompiledSeriesMarkdown,
  compiledSeriesMembers,
} from "./lib/compile-series.mjs";
import { loadEnvLocal } from "./lib/load-env-local.mjs";
import {
  MKB_STORY_ID,
  refreshMotherKnowsBestCiphertext,
  bumpMotherKnowsBestCiphertextVersion,
} from "./lib/mother-knows-best-ciphertext.mjs";
import { stashPasswordChapters } from "./lib/password-chapters.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const repoRoot = resolve(__dirname, "..");

const STORIES_JS = join(repoRoot, "data", "stories.js");
const DRIVE_IDS_JSON = join(repoRoot, "dist", "drive_doc_ids.json");
const OUT_DIR = join(repoRoot, "assets", "stories");
const ARGS = parseArgs(process.argv.slice(2));

function parseIdList(raw) {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (Number.isFinite(Number(s)) ? Number(s) : s));
}

function parseArgs(argv) {
  // null = one worker per story (fully parallel).
  const out = { concurrency: null, only: null, prune: true };
  const positional = [];
  for (const arg of argv) {
    if (arg.startsWith("--concurrency=")) {
      const raw = arg.slice("--concurrency=".length).trim().toLowerCase();
      if (raw === "all" || raw === "max") {
        out.concurrency = null;
      } else {
        const n = parseInt(raw, 10);
        if (Number.isFinite(n) && n > 0) out.concurrency = n;
      }
    } else if (arg.startsWith("--only=")) {
      out.only = new Set(parseIdList(arg.slice("--only=".length)));
    } else if (arg === "--no-prune") {
      out.prune = false;
    } else if (!arg.startsWith("--")) {
      positional.push(arg);
    }
  }
  // Treat any positional args as a comma-separated list of story ids, e.g.
  // `npm run sync 42,43,1` or `npm run sync 42 43 1`.
  if (!out.only && positional.length) {
    out.only = new Set(parseIdList(positional.join(",")));
  }
  return out;
}

function loadStories() {
  const code = readFileSync(STORIES_JS, "utf8");
  const sandbox = { window: {} };
  createContext(sandbox);
  new Script(code, { filename: "data/stories.js" }).runInContext(sandbox);
  const stories = sandbox.window.DATA_STORIES;
  if (!Array.isArray(stories)) {
    throw new Error("data/stories.js did not populate window.DATA_STORIES");
  }
  return stories;
}

function loadDrivePublishUrls() {
  const fromJson = new Map();
  if (existsSync(DRIVE_IDS_JSON)) {
    try {
      const parsed = JSON.parse(readFileSync(DRIVE_IDS_JSON, "utf8"));
      for (const row of parsed.mappings || []) {
        if (row && row.story_id != null && row.publish_url) {
          fromJson.set(Number(row.story_id), String(row.publish_url).trim());
        }
      }
    } catch (err) {
      console.error(
        `Could not read ${DRIVE_IDS_JSON}: ${err.message}`,
      );
    }
  }
  return fromJson;
}

function resolveDriveUrl(story, publishUrls) {
  if (story && story.driveUrl) return story.driveUrl;
  if (!story || story.id == null) return null;
  const envKey = `STORY_${story.id}_PUBLISH_URL`;
  const fromEnv = process.env[envKey];
  if (fromEnv && fromEnv.trim()) return fromEnv.trim();
  return publishUrls.get(Number(story.id)) || null;
}

function applyPrivateDriveUrls(stories, publishUrls) {
  for (const story of stories) {
    if (story.driveUrl) continue;
    const url = resolveDriveUrl(story, publishUrls);
    if (url) story.driveUrl = url;
  }
}

/**
 * Updates the `wordCount` field for the given story ids in data/stories.js.
 *
 * `updates` is an array of `{ id, words, fullLengthNovel }`. For each entry:
 *   - If the matching block already has a `wordCount: N,` line, replace it.
 *   - If it doesn't and the story is not a full-length novel, insert one
 *     directly after the `id: N,` line.
 *   - Full-length novels with no existing wordCount field are left alone
 *     (the UI bypasses wordCount for them anyway).
 *
 * Top-level story blocks are detected as line-exact `  {` ... `  },` pairs at
 * indent 2 (matching the file's existing style). When the same id appears in
 * multiple blocks (e.g. id 43 has both a Part 1 and Part 2 entry), the block
 * containing a `driveUrl:` line is preferred — that's the one we actually
 * just synced from.
 *
 * Returns one result per requested update describing what happened.
 */
export function applyWordCountUpdates(filepath, updates) {
  if (!updates.length) return [];
  const content = readFileSync(filepath, "utf8");
  const lines = content.split("\n");

  const findBlocks = () => {
    const blocks = [];
    let start = -1;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (start === -1) {
        if (line === "  {") start = i;
      } else if (line === "  }," || line === "  }") {
        blocks.push({ start, end: i });
        start = -1;
      }
    }
    return blocks;
  };

  const ID_RE = /^    id:\s+(\d+),\s*$/;
  const WC_RE = /^    wordCount:\s+(\d+),\s*$/;
  const DRIVE_RE = /^    driveUrl:/;

  const results = [];
  let dirty = false;

  for (const { id, words, fullLengthNovel } of updates) {
    const blocks = findBlocks();
    const matches = [];
    for (const blk of blocks) {
      for (let i = blk.start; i <= blk.end; i++) {
        const m = lines[i].match(ID_RE);
        if (m && Number(m[1]) === id) {
          matches.push(blk);
          break;
        }
      }
    }
    if (!matches.length) {
      results.push({ id, status: "block-not-found", words });
      continue;
    }
    let target = matches[0];
    if (matches.length > 1) {
      const withDrive = matches.filter((blk) =>
        lines.slice(blk.start, blk.end + 1).some((l) => DRIVE_RE.test(l)),
      );
      if (withDrive.length) target = withDrive[0];
    }

    let wcIdx = -1;
    for (let i = target.start; i <= target.end; i++) {
      if (WC_RE.test(lines[i])) {
        wcIdx = i;
        break;
      }
    }

    const newLine = `    wordCount: ${words},`;
    if (wcIdx !== -1) {
      const oldWords = Number(lines[wcIdx].match(WC_RE)[1]);
      if (oldWords === words) {
        results.push({ id, status: "unchanged", words });
        continue;
      }
      lines[wcIdx] = newLine;
      dirty = true;
      results.push({ id, status: "updated", words, from: oldWords });
      continue;
    }

    if (fullLengthNovel) {
      results.push({ id, status: "skipped-novel", words });
      continue;
    }

    let idIdx = -1;
    for (let i = target.start; i <= target.end; i++) {
      if (ID_RE.test(lines[i])) {
        idIdx = i;
        break;
      }
    }
    if (idIdx === -1) {
      results.push({ id, status: "id-line-not-found", words });
      continue;
    }
    lines.splice(idIdx + 1, 0, newLine);
    dirty = true;
    results.push({ id, status: "added", words });
  }

  if (dirty) writeFileSync(filepath, lines.join("\n"), "utf8");
  return results;
}

async function syncOne(story, td) {
  if (!story.driveUrl) return { id: story.id, skipped: "no driveUrl" };
  const md = await fetchMarkdownFromPublishUrl(story.driveUrl, td);
  const outPath = join(OUT_DIR, `${story.id}.md`);
  const publicMd = stashPasswordChapters(repoRoot, story, md);
  writeFileSync(outPath, publicMd, "utf8");

  let preview = null;
  const pr = story.previewRead;
  if (
    pr &&
    typeof pr.md === "string" &&
    pr.md.trim() &&
    typeof pr.fromChapter === "number" &&
    Number.isFinite(pr.fromChapter) &&
    typeof pr.toChapter === "number" &&
    Number.isFinite(pr.toChapter)
  ) {
    const previewPath = resolve(repoRoot, pr.md);
    if (previewPath !== outPath) {
      const previewMd = extractChapterRange(md, pr.fromChapter, pr.toChapter);
      writeFileSync(previewPath, previewMd, "utf8");
      preview = {
        path: pr.md,
        bytes: previewMd.length,
        words: countWords(previewMd),
        fromChapter: pr.fromChapter,
        toChapter: pr.toChapter,
      };
    }
  }

  return {
    id: story.id,
    bytes: md.length,
    words: countWords(md),
    title: story.title,
    preview,
  };
}

async function runWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function next() {
    while (true) {
      const i = cursor++;
      if (i >= items.length) return;
      try {
        results[i] = await worker(items[i], i);
      } catch (err) {
        results[i] = { error: err.message, item: items[i] };
      }
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, next);
  await Promise.all(workers);
  return results;
}

function pruneOrphans(validIds, stories) {
  if (!existsSync(OUT_DIR)) return [];
  const removed = [];
  const noFullMd = new Set();
  for (const s of stories || []) {
    // Password-gated / preview-only stories must not keep a plaintext <id>.md
    // when the preview lives in a separate *-preview.md file.
    if (!s.driveUrl && s.previewRead && s.previewRead.md) {
      const previewPath = resolve(repoRoot, s.previewRead.md);
      const fullPath = join(OUT_DIR, `${s.id}.md`);
      if (previewPath !== fullPath) noFullMd.add(String(s.id));
    }
  }
  for (const f of readdirSync(OUT_DIR)) {
    if (!f.endsWith(".md")) continue;
    // Keep dedicated preview extracts like `43-preview.md` / `49-preview.md`.
    if (/^\d+-preview\.md$/.test(f)) continue;
    // Keep encrypt payloads elsewhere; never treat .enc.json here.
    const id = f.slice(0, -3);
    if (noFullMd.has(id)) {
      unlinkSync(join(OUT_DIR, f));
      removed.push(f);
      continue;
    }
    const idNum = Number(id);
    const key = Number.isFinite(idNum) && String(idNum) === id ? idNum : id;
    if (!validIds.has(key)) {
      unlinkSync(join(OUT_DIR, f));
      removed.push(f);
    }
  }
  return removed;
}

function compilationIsSelected(story, all) {
  if (!story || !story.compileFromSeries) return false;
  if (!ARGS.only) return true;
  if (ARGS.only.has(story.id)) return true;
  return compiledSeriesMembers(all, story.compileFromSeries).some((m) =>
    ARGS.only.has(m.id),
  );
}

async function readMemberMarkdown(member, td) {
  const outPath = join(OUT_DIR, `${member.id}.md`);
  if (existsSync(outPath)) return readFileSync(outPath, "utf8");
  if (!member.driveUrl) {
    throw new Error(
      `#${member.id} "${member.title}" has no markdown and no driveUrl`,
    );
  }
  console.log(
    `  fetch #${member.id} "${member.title}" (missing local markdown)`,
  );
  const md = await fetchMarkdownFromPublishUrl(member.driveUrl, td);
  writeFileSync(outPath, md, "utf8");
  return md;
}

async function compileOneSeriesStory(story, all, td) {
  const members = compiledSeriesMembers(all, story.compileFromSeries);
  if (!members.length) {
    throw new Error(
      `no released stories in series "${story.compileFromSeries}"`,
    );
  }
  assertCoverIdentifiers(members);
  const bodies = new Map();
  for (const member of members) {
    bodies.set(member.id, await readMemberMarkdown(member, td));
  }
  const md = buildCompiledSeriesMarkdown(members, (member) => {
    const body = bodies.get(member.id);
    if (body == null) {
      throw new Error(`missing body for #${member.id}`);
    }
    return body;
  });
  writeFileSync(join(OUT_DIR, `${story.id}.md`), md, "utf8");
  const last = members[members.length - 1];
  return {
    id: story.id,
    title: story.title,
    bytes: md.length,
    words: countWords(md),
    chapters: members.length,
    cover: last && last.cover ? last.cover : null,
    releaseDate: last && last.releaseDate ? last.releaseDate : null,
  };
}

async function main() {
  loadEnvLocal(repoRoot);
  if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
  const all = loadStories();
  applyPrivateDriveUrls(all, loadDrivePublishUrls());
  const driveStories = (
    ARGS.only ? all.filter((s) => ARGS.only.has(s.id)) : all
  ).filter((s) => s.driveUrl && !s.compileFromSeries);
  const compilations = all.filter((s) => compilationIsSelected(s, all));
  if (!driveStories.length && !compilations.length) {
    console.error("No matching stories to sync.");
    process.exit(1);
  }
  const concurrency =
    ARGS.concurrency == null
      ? Math.max(driveStories.length, 1)
      : Math.min(ARGS.concurrency, Math.max(driveStories.length, 1));
  const td = makeTurndown();
  const t0 = Date.now();
  let results = [];
  if (driveStories.length) {
    console.log(
      `Syncing ${driveStories.length} stories (concurrency=${concurrency})...`,
    );
    results = await runWithConcurrency(driveStories, concurrency, (s) =>
      syncOne(s, td),
    );
  }
  const stories = driveStories;

  const ok = [];
  const errs = [];
  const wcUpdates = [];
  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    const s = stories[i];
    if (r.error) {
      errs.push({ id: s.id, title: s.title, error: r.error });
      console.error(`  FAIL  #${s.id} "${s.title}": ${r.error}`);
    } else if (r.skipped) {
      console.log(`  SKIP  #${s.id}: ${r.skipped}`);
    } else {
      ok.push(r);
      console.log(
        `  ok    #${s.id} "${s.title}" (${r.bytes} bytes, ${r.words} words)`,
      );
      if (r.preview) {
        console.log(
          `  preview #${s.id}: ${r.preview.path} (ch ${r.preview.fromChapter}-${r.preview.toChapter}, ${r.preview.words} words)`,
        );
      }
      wcUpdates.push({
        id: s.id,
        words: r.words,
        fullLengthNovel: !!s.fullLengthNovel,
      });
    }
  }

  const catalogUpdates = [];
  if (compilations.length) {
    console.log(
      `Compiling ${compilations.length} series collection${
        compilations.length === 1 ? "" : "s"
      }...`,
    );
  }
  for (const story of compilations) {
    try {
      const compiled = await compileOneSeriesStory(story, all, td);
      ok.push(compiled);
      console.log(
        `  ok    #${compiled.id} "${compiled.title}" (compiled ${compiled.chapters} chapters, ${compiled.bytes} bytes, ${compiled.words} words)`,
      );
      wcUpdates.push({
        id: compiled.id,
        words: compiled.words,
        fullLengthNovel: false,
      });
      if (compiled.cover || compiled.releaseDate) {
        const members = compiledSeriesMembers(all, story.compileFromSeries);
        const coverIsChapter = members.some((m) => m.cover === story.cover);
        catalogUpdates.push({
          id: compiled.id,
          // A cover that isn't one of the chapter covers (the marked
          // Lowblowtober poster) stays put. A chapter cover still tracks
          // the latest chapter.
          cover: !story.cover || coverIsChapter ? compiled.cover : null,
          releaseDate: compiled.releaseDate,
        });
      }
    } catch (err) {
      errs.push({ id: story.id, title: story.title, error: err.message });
      console.error(`  FAIL  #${story.id} "${story.title}": ${err.message}`);
    }
  }

  const catalogResults = applyCompilationCatalogFields(
    STORIES_JS,
    catalogUpdates,
  );
  for (const r of catalogResults) {
    if (r.status === "updated") {
      console.log(
        `  meta  #${r.id}: ${r.changed.join(", ")} follows the latest chapter`,
      );
    } else if (r.status !== "unchanged") {
      console.warn(`  meta  #${r.id}: ${r.status}`);
    }
  }

  const wcResults = applyWordCountUpdates(STORIES_JS, wcUpdates);
  for (const r of wcResults) {
    if (r.status === "updated") {
      console.log(`  wc    #${r.id}: ${r.from} -> ${r.words}`);
    } else if (r.status === "added") {
      console.log(`  wc    #${r.id}: added ${r.words}`);
    } else if (r.status === "skipped-novel") {
      // No-op for full-length novels with no existing field.
    } else if (r.status === "unchanged") {
      // No-op when the count didn't move.
    } else {
      console.warn(`  wc    #${r.id}: ${r.status}`);
    }
  }

  let pruned = [];
  if (ARGS.prune && !ARGS.only) {
    const validIds = new Set(all.map((s) => s.id));
    pruned = pruneOrphans(validIds, all);
    for (const f of pruned) console.log(`  prune ${f}`);
  }

  const mkbSyncFailed = errs.some((e) => e.id === MKB_STORY_ID);
  if (!mkbSyncFailed) {
    const mkb = refreshMotherKnowsBestCiphertext(repoRoot, process.env);
    if (mkb.status === "missing-md") {
      // Unreleased / never synced locally — skip.
    } else if (mkb.status === "missing-password") {
      console.error(
        "Mother Knows Best: set MOTHER_KNOWS_BEST_READER_PASSWORD in .env.local",
      );
      process.exit(1);
    } else if (mkb.status === "updated") {
      console.log(
        `  enc   #${MKB_STORY_ID} mother-knows-best.enc.json (sourceSha256 ${mkb.sourceSha256})`,
      );
      const bump = bumpMotherKnowsBestCiphertextVersion(STORIES_JS);
      if (bump.status === "updated") {
        console.log(
          `  enc   #${MKB_STORY_ID} storyCiphertextVersion ${bump.from} -> ${bump.to}`,
        );
      } else {
        console.warn(`  enc   #${MKB_STORY_ID} version bump: ${bump.status}`);
      }
    } else if (mkb.status === "unchanged") {
      console.log(`  enc   #${MKB_STORY_ID} ciphertext up to date`);
    }
  }

  const dt = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(
    `\nDone in ${dt}s: ${ok.length} ok, ${errs.length} errors${
      pruned.length ? `, ${pruned.length} pruned` : ""
    }.`,
  );
  if (errs.length) process.exit(1);
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] || "")).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
