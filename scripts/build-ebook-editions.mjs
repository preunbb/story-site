#!/usr/bin/env node
/*
 * Build reusable ebook edition variants (PDF + EPUB) with any combination of
 * AI cover / zero-AI text cover and illustrated / text-only interiors.
 *
 * Standard 6-copy publish set (3 variants × EPUB & PDF), written into
 * dist/<id>_<snake_slug>/ together with that story's covers and images:
 *   ai-cover-no-ai-images  — AI cover + no AI images (text-only interior)
 *   ai-images              — AI cover + AI images (inline scene illustrations)
 *   no-ai-images           — no AI cover (typographic) + no AI images
 *
 * Usage (any catalog story — default builds all 6 copies):
 *   node scripts/build-ebook-editions.mjs --story=<id> \
 *     [--title="..."] \
 *     [--variant=ai-cover-no-ai-images|ai-images|no-ai-images|all] \
 *     [--format=epub|pdf|all] \
 *     [--markdown=path.md] [--scenes=path.json] \
 *     [--password|--no-password] [--rebuild-covers] \
 *     [--concurrency=3] [--out-dir=dist]
 *
 * Usage (Andrea & Lucas presets — Full Pair, Part 1, Part 2):
 *   node scripts/build-ebook-editions.mjs --andrea \
 *     [--edition=full|part-1|part-2|all] \
 *     [--variant=ai-cover-no-ai-images|ai-images|no-ai-images|all] \
 *     [--format=epub|pdf|all] \
 *     [--password|--no-password] [--rebuild-covers] \
 *     [--concurrency=3] [--out-dir=dist]
 *
 * Usage (every fully released catalog story, plus the three Andrea folders):
 *   node scripts/build-ebook-editions.mjs --all
 *
 * Examples:
 *   npm run publish -- 49
 *   npm run publish -- --all
 *   npm run ebooks:andrea -- --edition=part-1,part-2 --variant=ai-cover-no-ai-images
 *   npm run ebooks:andrea -- --edition=all --variant=all
 */

import { spawn, spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ANDREA_LUCAS_COMPLETE_MD,
  findStory,
  loadStories,
  readStoryMarkdownForExport,
  storyDistFolderName,
  storyHidesScenes,
} from "./lib/story-render.mjs";
import {
  extractChapterRange,
  extractFromChapter,
} from "./lib/andrea-lucas-export.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");

const ALL_VARIANTS = ["ai-cover-no-ai-images", "ai-images", "no-ai-images"];
const ALL_FORMATS = ["epub", "pdf"];
const ALL_ANDREA_EDITIONS = ["full", "part-1", "part-2"];
const ANDREA_STORY_IDS = new Set([43, 47, 62]);

const FULL_PAIR_DIR = join(repoRoot, "dist", "andrea-and-lucas-full-pair");
const FULL_PAIR_ILLUSTRATED_MD = join(FULL_PAIR_DIR, "illustrated.md");
const FULL_PAIR_SCENES_JSON = join(FULL_PAIR_DIR, "scenes.json");
const PARTS_CACHE_DIR = join(repoRoot, "dist", "andrea-and-lucas-parts");

const ANDREA_EDITIONS = {
  full: {
    key: "full",
    storyId: 43,
    catalogId: 62,
    coverStoryId: 62,
    title: "Andrea and Lucas",
    defaultPassword: false,
  },
  "part-1": {
    key: "part-1",
    storyId: 43,
    catalogId: 43,
    coverStoryId: 43,
    title: "Andrea and Lucas: Part 1",
    defaultPassword: false,
  },
  "part-2": {
    key: "part-2",
    storyId: 47,
    catalogId: 47,
    coverStoryId: 47,
    title: "Andrea and Lucas: Part 2",
    defaultPassword: false,
  },
};

function usage(msg) {
  if (msg) console.error(`error: ${msg}\n`);
  console.error(
    [
      "Usage:",
      "  node scripts/build-ebook-editions.mjs --story=<id> [--title=\"...\"] [--variant=...] [--format=epub|pdf|all] [--password|--no-password] [--rebuild-covers] [--concurrency=3]",
      "  node scripts/build-ebook-editions.mjs --andrea [--edition=full|part-1|part-2|all] [--variant=...] [--format=epub|pdf|all] [--password|--no-password] [--rebuild-covers] [--concurrency=3]",
      "  node scripts/build-ebook-editions.mjs --all [--rebuild-covers] [--concurrency=3]",
      "",
      `Variants: ${ALL_VARIANTS.join(", ")}, all`,
    ].join("\n"),
  );
  process.exit(msg ? 2 : 0);
}

function parseList(raw, allowed, flagName) {
  const parts = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!parts.length) usage(`${flagName} requires a value`);
  if (parts.includes("all")) return [...allowed];
  for (const p of parts) {
    if (!allowed.includes(p)) {
      usage(`invalid ${flagName} "${p}" (expected one of: ${allowed.join(", ")}, all)`);
    }
  }
  return [...new Set(parts)];
}

function parseArgs(argv) {
  const opts = {
    all: false,
    andrea: false,
    storyId: null,
    title: null,
    editions: [...ALL_ANDREA_EDITIONS],
    variants: [...ALL_VARIANTS],
    formats: [...ALL_FORMATS],
    passwordOverride: null, // null | true | false
    rebuildCovers: false,
    outDir: "dist",
    markdown: null,
    scenes: null,
    concurrency: 3,
    skipVerify: false,
  };

  for (const arg of argv) {
    if (arg === "-h" || arg === "--help") {
      usage();
    } else if (arg === "--all") {
      opts.all = true;
    } else if (arg === "--andrea") {
      opts.andrea = true;
    } else if (arg.startsWith("--story=")) {
      opts.storyId = Number(arg.slice("--story=".length));
      if (!Number.isInteger(opts.storyId)) usage(`invalid --story: ${arg}`);
    } else if (arg.startsWith("--title=")) {
      opts.title = arg.slice("--title=".length);
    } else if (arg.startsWith("--edition=")) {
      opts.editions = parseList(
        arg.slice("--edition=".length),
        ALL_ANDREA_EDITIONS,
        "--edition",
      );
    } else if (arg.startsWith("--variant=")) {
      opts.variants = parseList(
        arg.slice("--variant=".length),
        ALL_VARIANTS,
        "--variant",
      );
    } else if (arg.startsWith("--format=")) {
      opts.formats = parseList(
        arg.slice("--format=".length),
        ALL_FORMATS,
        "--format",
      );
    } else if (arg === "--password") {
      opts.passwordOverride = true;
    } else if (arg === "--no-password") {
      opts.passwordOverride = false;
    } else if (arg === "--rebuild-covers") {
      opts.rebuildCovers = true;
    } else if (arg.startsWith("--out-dir=")) {
      opts.outDir = arg.slice("--out-dir=".length);
    } else if (arg.startsWith("--markdown=")) {
      opts.markdown = arg.slice("--markdown=".length);
    } else if (arg.startsWith("--scenes=")) {
      opts.scenes = arg.slice("--scenes=".length);
    } else if (arg.startsWith("--concurrency=")) {
      const n = Number(arg.slice("--concurrency=".length));
      if (!Number.isInteger(n) || n < 1) usage(`invalid --concurrency: ${arg}`);
      opts.concurrency = n;
    } else if (arg === "--skip-verify") {
      opts.skipVerify = true;
    } else {
      usage(`unknown argument: ${arg}`);
    }
  }

  const modes = [opts.all, opts.andrea, opts.storyId != null].filter(Boolean).length;
  if (modes !== 1) {
    usage("pass exactly one of --all, --andrea, or --story=<id>");
  }
  return opts;
}

function pythonInterpreter() {
  const venv = join(repoRoot, ".venv-crop", "bin", "python3");
  return existsSync(venv) ? venv : "python3";
}

function runAsync(label, cmd, args) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(cmd, args, {
      cwd: repoRoot,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => {
      stdout += d.toString();
    });
    child.stderr.on("data", (d) => {
      stderr += d.toString();
    });
    child.on("error", (err) => {
      reject(new Error(`${label}: failed to spawn ${cmd}: ${err.message}`));
    });
    child.on("close", (code) => {
      if (code !== 0) {
        const detail = (stderr || stdout).trim();
        reject(new Error(`${label} failed (exit ${code})${detail ? `:\n${detail}` : ""}`));
        return;
      }
      const line = stdout
        .trim()
        .split("\n")
        .filter((l) => l.trim())
        .pop();
      console.log(`[ebooks] ${label}${line ? ` — ${line}` : ""}`);
      resolvePromise();
    });
  });
}

async function runPool(items, concurrency, worker) {
  const limit = Math.max(1, Math.min(concurrency, items.length || 1));
  let cursor = 0;
  const runners = Array.from({ length: limit }, async () => {
    while (true) {
      const idx = cursor++;
      if (idx >= items.length) return;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
}

function countSceneTags(md) {
  return [...String(md || "").matchAll(/\[\[\s*scene\s*:[^\]]+\]\]/gi)].length;
}

function prepareAndreaSlices(needsIllustrated) {
  if (!existsSync(ANDREA_LUCAS_COMPLETE_MD)) {
    throw new Error(
      `Missing ${ANDREA_LUCAS_COMPLETE_MD}. Run \`npm run sync:andrea-complete\` first.`,
    );
  }
  mkdirSync(PARTS_CACHE_DIR, { recursive: true });

  const fullText = readFileSync(ANDREA_LUCAS_COMPLETE_MD, "utf8");
  const part1Text = extractChapterRange(fullText, 1, 7);
  const part2Text = extractFromChapter(fullText, 8);

  const part1TextPath = join(PARTS_CACHE_DIR, "part-1.md");
  const part2TextPath = join(PARTS_CACHE_DIR, "part-2.md");
  writeFileSync(part1TextPath, part1Text, "utf8");
  writeFileSync(part2TextPath, part2Text, "utf8");

  const sources = {
    full: { textMd: ANDREA_LUCAS_COMPLETE_MD },
    "part-1": { textMd: part1TextPath },
    "part-2": { textMd: part2TextPath },
  };

  if (needsIllustrated) {
    if (!existsSync(FULL_PAIR_ILLUSTRATED_MD) || !existsSync(FULL_PAIR_SCENES_JSON)) {
      throw new Error(
        `Missing illustrated Andrea manuscript (${FULL_PAIR_ILLUSTRATED_MD} / ${FULL_PAIR_SCENES_JSON}).`,
      );
    }
    const fullIll = readFileSync(FULL_PAIR_ILLUSTRATED_MD, "utf8");
    const allScenes = JSON.parse(readFileSync(FULL_PAIR_SCENES_JSON, "utf8"));
    const part1Ill = extractChapterRange(fullIll, 1, 7);
    const part2Ill = extractFromChapter(fullIll, 8);

    const tagsIn = (md) =>
      new Set([...md.matchAll(/\[\[scene:([^\]]+)\]\]/g)].map((m) => m[1].trim()));
    const matchTags = (tags) =>
      allScenes.filter((s) => [...tags].some((id) => s.path && s.path.includes(id)));

    const part1IllPath = join(PARTS_CACHE_DIR, "part-1-illustrated.md");
    const part2IllPath = join(PARTS_CACHE_DIR, "part-2-illustrated.md");
    const part1ScenesPath = join(PARTS_CACHE_DIR, "part-1-scenes.json");
    const part2ScenesPath = join(PARTS_CACHE_DIR, "part-2-scenes.json");

    writeFileSync(part1IllPath, part1Ill, "utf8");
    writeFileSync(part2IllPath, part2Ill, "utf8");
    writeFileSync(
      part1ScenesPath,
      JSON.stringify(matchTags(tagsIn(part1Ill)), null, 2) + "\n",
      "utf8",
    );
    writeFileSync(
      part2ScenesPath,
      JSON.stringify(matchTags(tagsIn(part2Ill)), null, 2) + "\n",
      "utf8",
    );

    sources.full.illMd = FULL_PAIR_ILLUSTRATED_MD;
    sources.full.scenesJson = FULL_PAIR_SCENES_JSON;
    sources.full.sceneTagCount = countSceneTags(fullIll);
    sources["part-1"].illMd = part1IllPath;
    sources["part-1"].scenesJson = part1ScenesPath;
    sources["part-1"].sceneTagCount = countSceneTags(part1Ill);
    sources["part-2"].illMd = part2IllPath;
    sources["part-2"].scenesJson = part2ScenesPath;
    sources["part-2"].sceneTagCount = countSceneTags(part2Ill);
  }

  return sources;
}

function variantSpec(variant) {
  switch (variant) {
    case "ai-images":
      return { coverKind: "ai", inlineImages: true };
    case "no-ai-images":
      return { coverKind: "text", inlineImages: false };
    case "ai-cover-no-ai-images":
      return { coverKind: "ai", inlineImages: false };
    default:
      throw new Error(`Unknown variant: ${variant}`);
  }
}

function folderRel(outDir, catalogId, title) {
  return join(outDir, storyDistFolderName(catalogId, title));
}

function coverOutRel(folder, kind) {
  return join(folder, "covers", kind === "ai" ? "cover-ai.jpg" : "cover-text.jpg");
}

function uniqueDestName(destDir, srcPath, used) {
  const base = basename(srcPath);
  if (!used.has(base)) {
    used.add(base);
    return base;
  }
  const ext = extname(base);
  const stem = base.slice(0, base.length - ext.length);
  const parent = basename(dirname(srcPath)).replace(/[^a-zA-Z0-9._-]+/g, "_");
  let candidate = `${parent}_${stem}${ext}`;
  let n = 2;
  while (used.has(candidate)) {
    candidate = `${parent}_${stem}_${n}${ext}`;
    n += 1;
  }
  used.add(candidate);
  return candidate;
}

function copyAsset(srcRel, destDir, used, copied) {
  if (!srcRel) return;
  const srcAbs = resolve(repoRoot, srcRel);
  if (!existsSync(srcAbs)) {
    console.warn(`[ebooks] missing asset: ${srcRel}`);
    return;
  }
  mkdirSync(destDir, { recursive: true });
  const name = uniqueDestName(destDir, srcAbs, used);
  const destAbs = join(destDir, name);
  copyFileSync(srcAbs, destAbs);
  copied.push(destAbs);
}

function markdownImagePaths(md) {
  const paths = [];
  const text = String(md || "");
  for (const m of text.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
    paths.push(m[1].trim().replace(/^<|>$/g, ""));
  }
  for (const m of text.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)) {
    paths.push(m[1].trim());
  }
  return paths;
}

function copyStoryAssets({
  folderRelPath,
  story,
  stories,
  markdown,
  extraScenes = [],
}) {
  const folderAbs = resolve(repoRoot, folderRelPath);
  const coversDir = join(folderAbs, "covers");
  const imagesDir = join(folderAbs, "images");
  mkdirSync(coversDir, { recursive: true });
  mkdirSync(imagesDir, { recursive: true });

  const coverUsed = new Set(["cover-ai.jpg", "cover-text.jpg"]);
  const imageUsed = new Set();
  const copied = [];

  if (story?.cover) {
    const srcAbs = resolve(repoRoot, story.cover);
    if (existsSync(srcAbs)) {
      const dest = join(coversDir, `cover${extname(story.cover) || ".jpg"}`);
      copyFileSync(srcAbs, dest);
      copied.push(dest);
    } else {
      console.warn(`[ebooks] missing catalog cover: ${story.cover}`);
    }
  }
  if (story?.coverFlip) {
    const srcAbs = resolve(repoRoot, story.coverFlip);
    if (existsSync(srcAbs)) {
      const dest = join(coversDir, `cover-flip${extname(story.coverFlip) || ".jpg"}`);
      copyFileSync(srcAbs, dest);
      copied.push(dest);
    } else {
      console.warn(`[ebooks] missing flip cover: ${story.coverFlip}`);
    }
  }

  for (const share of story?.chapterShares || []) {
    if (share?.cover) copyAsset(share.cover, coversDir, coverUsed, copied);
  }

  if (story?.compileFromSeries && Array.isArray(stories)) {
    for (const member of stories) {
      if (!member || member.compileFromSeries) continue;
      if (!member.series || member.series.id !== story.compileFromSeries) continue;
      if (member.cover) copyAsset(member.cover, coversDir, coverUsed, copied);
    }
  }

  const scenePaths = new Set();
  for (const scene of [...(story?.scenes || []), ...extraScenes]) {
    if (scene?.path) scenePaths.add(scene.path);
  }
  for (const p of markdownImagePaths(markdown)) scenePaths.add(p);
  for (const p of scenePaths) copyAsset(p, imagesDir, imageUsed, copied);

  console.log(
    `[ebooks] assets ${folderRelPath}: ${copied.length} cover/image file${copied.length === 1 ? "" : "s"}`,
  );
}

function extraScenesFromJson(scenesPath) {
  if (!scenesPath) return [];
  const abs = resolve(repoRoot, scenesPath);
  if (!existsSync(abs)) return [];
  const parsed = JSON.parse(readFileSync(abs, "utf8"));
  return Array.isArray(parsed) ? parsed : [];
}

function buildPlan(opts) {
  const coverTasks = new Map();
  const jobs = [];
  const packages = [];

  const queueCover = ({ kind, storyId, title, outRel }) => {
    const outAbs = resolve(repoRoot, outRel);
    if (!coverTasks.has(outRel) && (opts.rebuildCovers || !existsSync(outAbs))) {
      coverTasks.set(outRel, { kind, storyId, title, outRel });
    }
    return outRel;
  };

  if (opts.andrea) {
    const needsIllustrated = opts.variants.includes("ai-images");
    const slices = prepareAndreaSlices(needsIllustrated);
    const stories = loadStories();
    for (const editionKey of opts.editions) {
      const ed = ANDREA_EDITIONS[editionKey];
      const catalogStory = findStory(stories, ed.catalogId);
      const folderTitle = catalogStory?.title || ed.title;
      const folder = folderRel(opts.outDir, ed.catalogId, folderTitle);
      mkdirSync(resolve(repoRoot, folder), { recursive: true });
      const includePassword =
        opts.passwordOverride != null ? opts.passwordOverride : ed.defaultPassword;
      const src = slices[editionKey];
      for (const variant of opts.variants) {
        const spec = variantSpec(variant);
        const coverRel = queueCover({
          kind: spec.coverKind,
          storyId: ed.coverStoryId,
          title: ed.title,
          outRel: coverOutRel(folder, spec.coverKind),
        });
        const markdownPath = spec.inlineImages ? src.illMd : src.textMd;
        const scenesPath = spec.inlineImages ? src.scenesJson : null;
        const expectedSceneTags =
          spec.inlineImages && !storyHidesScenes(catalogStory)
            ? src.sceneTagCount || 0
            : 0;
        for (const format of opts.formats) {
          const outRel = join(folder, `${variant}.${format}`);
          jobs.push({
            format,
            variant,
            coverKind: spec.coverKind,
            storyId: ed.storyId,
            title: ed.title,
            coverRel,
            markdownPath,
            scenesPath,
            inlineImages: spec.inlineImages,
            expectedSceneTags,
            includePassword,
            outRel,
            outAbs: resolve(repoRoot, outRel),
          });
        }
      }
      packages.push({
        folderRelPath: folder,
        story: catalogStory,
        stories,
        markdownPath: src.illMd || src.textMd,
        extraScenes: extraScenesFromJson(src.scenesJson),
      });
    }
    return { coverTasks: [...coverTasks.values()], jobs, packages };
  }

  const stories = loadStories();
  const baseStory = findStory(stories, opts.storyId);
  if (!baseStory) {
    throw new Error(`No story with id ${opts.storyId} in data/stories.js`);
  }
  const title = opts.title || baseStory.title;
  const folder = folderRel(opts.outDir, opts.storyId, baseStory.title);
  mkdirSync(resolve(repoRoot, folder), { recursive: true });
  const includePassword =
    opts.passwordOverride != null ? opts.passwordOverride : false;

  let sourceMarkdown = "";
  let sourceSceneTags = 0;
  try {
    sourceMarkdown = opts.markdown
      ? readFileSync(resolve(repoRoot, opts.markdown), "utf8")
      : readStoryMarkdownForExport(opts.storyId);
    sourceSceneTags = countSceneTags(sourceMarkdown);
  } catch {
    sourceSceneTags = 0;
  }

  for (const variant of opts.variants) {
    const spec = variantSpec(variant);
    const coverRel = queueCover({
      kind: spec.coverKind,
      storyId: opts.storyId,
      title,
      outRel: coverOutRel(folder, spec.coverKind),
    });
    const expectedSceneTags =
      spec.inlineImages && !storyHidesScenes(baseStory) ? sourceSceneTags : 0;
    for (const format of opts.formats) {
      const outRel = join(folder, `${variant}.${format}`);
      jobs.push({
        format,
        variant,
        coverKind: spec.coverKind,
        storyId: opts.storyId,
        title,
        coverRel,
        markdownPath: opts.markdown,
        scenesPath: spec.inlineImages ? opts.scenes : null,
        inlineImages: spec.inlineImages,
        expectedSceneTags,
        includePassword,
        outRel,
        outAbs: resolve(repoRoot, outRel),
      });
    }
  }
  packages.push({
    folderRelPath: folder,
    story: baseStory,
    stories,
    markdownPath: opts.markdown,
    markdownText: sourceMarkdown,
    extraScenes: extraScenesFromJson(opts.scenes),
  });
  return { coverTasks: [...coverTasks.values()], jobs, packages };
}

function renderJobAsync(job) {
  const script =
    job.format === "epub"
      ? "scripts/render-story-epub.mjs"
      : "scripts/render-story-pdf.mjs";
  const args = [
    script,
    String(job.storyId),
    `--title=${job.title}`,
    `--cover=${job.coverRel}`,
    `--out=${job.outRel}`,
  ];
  if (job.markdownPath) args.push(`--markdown=${job.markdownPath}`);
  if (job.inlineImages && job.scenesPath) args.push(`--scenes=${job.scenesPath}`);
  if (!job.inlineImages) args.push("--no-images");
  if (!job.includePassword) args.push("--no-password");
  return runAsync(`${job.format.toUpperCase()} ${job.outRel}`, process.execPath, args);
}

function verifyBuiltFiles(records) {
  const payload = JSON.stringify(records);
  const py = `
import json, sys, zipfile
from pathlib import Path

records = json.loads(sys.argv[1])
failed = False
for r in records:
    p = Path(r["outAbs"])
    if not p.is_file() or p.stat().st_size == 0:
        print(f"  [FAIL] {r['outRel']} | missing or empty")
        failed = True
        continue
    if r["format"] == "pdf":
        head = p.read_bytes()[:5]
        ok = head == b"%PDF-"
        status = "OK" if ok else "FAIL"
        print(f"  [{status}] {r['outRel']} | pdf_header={ok} | cover={r['coverKind']} | size={p.stat().st_size // 1024} KB")
        if not ok:
            failed = True
        continue
    with zipfile.ZipFile(p) as z:
        names = z.namelist()
        imgs = [n for n in names if n.lower().endswith((".jpg", ".jpeg", ".png", ".gif", ".webp"))]
        scene_imgs = [n for n in imgs if "images/" in n]
        blob = "\\n".join(
            z.read(n).decode("utf-8", "replace")
            for n in names
            if n.endswith((".xhtml", ".html", ".opf", ".ncx"))
        )
        has_pw = "Online reader password:" in blob
        has_leftover = "[[scene:" in blob or "missing scene" in blob.lower()
        if not r["inlineImages"]:
            ok_imgs = len(scene_imgs) == 0
        elif r["expectedSceneTags"] > 0:
            ok_imgs = len(scene_imgs) > 0
        else:
            ok_imgs = True
        ok_pw = has_pw == r["includePassword"]
        ok_cover = any(n.endswith("cover.jpg") or n.endswith("cover.png") for n in imgs)
        ok = ok_imgs and ok_pw and ok_cover and not has_leftover
        status = "OK" if ok else "FAIL"
        note = " (no [[scene:]] tags in story)" if (r["inlineImages"] and r["expectedSceneTags"] == 0 and len(scene_imgs) == 0) else ""
        print(f"  [{status}] {r['outRel']} | cover={r['coverKind']}:{ok_cover} | inline_scenes={len(scene_imgs)}{note} | password={has_pw}")
        if not ok:
            failed = True
if failed:
    sys.exit(1)
`;
  console.log("\n[ebooks] verifying outputs...");
  const res = spawnSync(pythonInterpreter(), ["-c", py, payload], {
    cwd: repoRoot,
    stdio: "inherit",
  });
  if (res.status !== 0) {
    throw new Error("Output verification failed");
  }
}

function andreaEditionForStoryId(storyId) {
  if (storyId === 62) return "full";
  if (storyId === 43) return "part-1";
  if (storyId === 47) return "part-2";
  return null;
}

function releasedStoryIds(stories) {
  return stories
    .filter((s) => s && Number(s.state) === 2 && Number.isInteger(Number(s.id)))
    .map((s) => Number(s.id))
    .filter((id) => !ANDREA_STORY_IDS.has(id))
    .sort((a, b) => a - b);
}

async function executePlan(opts) {
  const { coverTasks, jobs, packages } = buildPlan(opts);

  if (coverTasks.length) {
    await runPool(coverTasks, opts.concurrency, (task) => {
      const pyArgs = ["scripts/make_cover.py"];
      if (task.kind === "text") {
        pyArgs.push("--text-only", "--title", task.title, "-o", task.outRel);
      } else {
        pyArgs.push(String(task.storyId), "--title", task.title, "-o", task.outRel);
      }
      return runAsync(`COVER (${task.kind}) ${task.outRel}`, pythonInterpreter(), pyArgs);
    });
  }

  await runPool(jobs, opts.concurrency, (job) => renderJobAsync(job));

  if (!opts.skipVerify) {
    verifyBuiltFiles(jobs);
  }

  for (const pack of packages) {
    let markdown = pack.markdownText || "";
    if (!markdown && pack.markdownPath) {
      const abs = resolve(repoRoot, pack.markdownPath);
      if (existsSync(abs)) markdown = readFileSync(abs, "utf8");
    }
    copyStoryAssets({
      folderRelPath: pack.folderRelPath,
      story: pack.story,
      stories: pack.stories,
      markdown,
      extraScenes: pack.extraScenes,
    });
  }

  console.log(`\n[ebooks] done (${jobs.length} file${jobs.length === 1 ? "" : "s"}):`);
  for (const job of jobs) {
    const bytes = statSync(job.outAbs).size;
    console.log(`  ${job.outRel} (${(bytes / 1024).toFixed(1)} KB)`);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.all) {
    const stories = loadStories();
    const ids = releasedStoryIds(stories);
    console.log(
      `[ebooks] building ${ids.length} released stories plus Andrea Full Pair, Part 1, and Part 2`,
    );
    for (const id of ids) {
      console.log(`\n[ebooks] ===== story ${id} =====`);
      await executePlan({
        ...opts,
        all: false,
        andrea: false,
        storyId: id,
        title: null,
        markdown: null,
        scenes: null,
      });
    }
    console.log("\n[ebooks] ===== Andrea and Lucas editions =====");
    await executePlan({
      ...opts,
      all: false,
      andrea: true,
      storyId: null,
      editions: [...ALL_ANDREA_EDITIONS],
    });
    return;
  }

  if (opts.storyId != null) {
    const edition = andreaEditionForStoryId(opts.storyId);
    if (edition) {
      await executePlan({
        ...opts,
        andrea: true,
        storyId: null,
        editions: [edition],
      });
      return;
    }
  }

  await executePlan(opts);
}

main().catch((err) => {
  console.error(`[ebooks] ${err.message}`);
  process.exit(1);
});
