#!/usr/bin/env node
/*
 * Standard 6-copy story publisher (3 variants × EPUB & PDF) plus covers
 * and story images, written into dist/<id>_<snake_slug>/:
 *   1. ai-cover-no-ai-images.{epub,pdf}  — AI cover + no AI images
 *   2. ai-images.{epub,pdf}              — AI cover + AI images
 *   3. no-ai-images.{epub,pdf}           — no AI cover + no AI images
 * Plus:
 *   covers/cover-ai.jpg, covers/cover-text.jpg, catalog/chapter covers
 *   images/  — scene illustrations and other story images
 *
 * Usage:
 *   node scripts/publish.mjs <storyId> ["<title>"] [extra flags...]
 *   node scripts/publish.mjs --all [extra flags...]
 *   npm run publish -- <storyId> ["<title>"] [--no-password] [--out-dir=dist]
 *   npm run publish -- --all
 *
 * Delegates to scripts/build-ebook-editions.mjs.
 */

import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");

function usage(msg) {
  if (msg) console.error(`error: ${msg}\n`);
  console.error(
    'Usage: node scripts/publish.mjs <storyId> ["<title>"] [--no-password] [--out-dir=dist]\n' +
      "       node scripts/publish.mjs --all [--no-password] [--out-dir=dist]",
  );
  process.exit(msg ? 2 : 0);
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.includes("-h") || argv.includes("--help")) usage();

  const flags = argv.filter((a) => a.startsWith("--"));
  const positional = argv.filter((a) => !a.startsWith("--"));
  const publishAll = flags.includes("--all");

  const args = [
    join(repoRoot, "scripts", "build-ebook-editions.mjs"),
    "--variant=all",
    "--format=all",
    "--rebuild-covers",
    "--no-password",
  ];

  if (publishAll) {
    if (positional.length) usage("--all does not take a story id");
    args.push("--all");
    args.push(...flags.filter((a) => a !== "--all"));
  } else {
    if (!positional.length) usage("missing <storyId>");
    const id = Number(positional[0]);
    if (!Number.isInteger(id)) {
      usage(`<storyId> must be an integer, got ${JSON.stringify(positional[0])}`);
    }
    const title = positional.slice(1).join(" ").trim();
    args.push(`--story=${id}`);
    if (title) args.push(`--title=${title}`);
    args.push(...flags);
  }

  const res = spawnSync(process.execPath, args, {
    cwd: repoRoot,
    stdio: "inherit",
  });
  if (res.error) {
    console.error(`[publish] failed: ${res.error.message}`);
    process.exit(1);
  }
  process.exit(res.status ?? 0);
}

main();
