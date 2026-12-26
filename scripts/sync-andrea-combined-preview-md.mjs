#!/usr/bin/env node
/*
 * Build the combined Andrea and Lucas site preview:
 * Part 1 chapters 1–2 (Cast omitted) plus Part 2 chapters 8–10.
 *
 * Usage: node scripts/sync-andrea-combined-preview-md.mjs
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const PART1_MD = join(repoRoot, "assets", "stories", "43.md");
const PART2_PREVIEW_MD = join(repoRoot, "assets", "stories", "47-preview.md");
const OUT = join(repoRoot, "assets", "stories", "62-preview.md");

export function stripAndreaPart1Cast(markdown) {
  const md = String(markdown || "");
  const match = md.match(/^# (?:<span[^>]*>)?Chapter 1:/m);
  if (!match || match.index == null) {
    throw new Error("Chapter 1 heading not found in Andrea and Lucas Part 1 markdown");
  }
  return md.slice(match.index).trim() + "\n";
}

function main() {
  if (!existsSync(PART1_MD)) {
    throw new Error(`Missing ${PART1_MD}`);
  }
  if (!existsSync(PART2_PREVIEW_MD)) {
    throw new Error(`Missing ${PART2_PREVIEW_MD}`);
  }
  const part1 = stripAndreaPart1Cast(readFileSync(PART1_MD, "utf8"));
  const part2 = readFileSync(PART2_PREVIEW_MD, "utf8").trim() + "\n";
  const preview = `${part1.trim()}\n\n${part2}`;
  writeFileSync(OUT, preview, "utf8");
  const words = preview.trim() ? preview.trim().split(/\s+/).length : 0;
  console.log(`Wrote ${OUT} (${words} words, chapters 1–2 and 8–10)`);
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isDirectRun) {
  try {
    main();
  } catch (e) {
    console.error(`[sync-andrea-combined-preview] ${e.message}`);
    process.exit(1);
  }
}
