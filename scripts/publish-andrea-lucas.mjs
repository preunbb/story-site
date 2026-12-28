#!/usr/bin/env node
/*
 * One-click Andrea & Lucas publish bundle.
 *
 * Syncs the canonical Google Doc + site previews (unless --skip-sync), then
 * builds the standard 6-copy matrix (3 variants × EPUB & PDF) for each of:
 *   - Full Pair / catalog Andrea and Lucas (full manuscript, no reader password)
 *   - Part 1            (no reader password)
 *   - Part 2            (no reader password)
 *
 * Usage:
 *   node scripts/publish-andrea-lucas.mjs [--skip-sync] [--edition=...] [--variant=...]
 *   npm run publish:andrea-lucas
 *
 * Outputs (gitignored under dist/):
 *   dist/62_andrea_and_lucas/{ai-cover-no-ai-images,ai-images,no-ai-images}.{epub,pdf}
 *   dist/43_andrea_and_lucas_part_1/{ai-cover-no-ai-images,ai-images,no-ai-images}.{epub,pdf}
 *   dist/47_andrea_and_lucas_part_2/{ai-cover-no-ai-images,ai-images,no-ai-images}.{epub,pdf}
 *   plus covers/ and images/ in each of those folders
 */

import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");

function run(label, args) {
  console.log(`\n[publish:andrea-lucas] ${label}`);
  const res = spawnSync(process.execPath, args, {
    cwd: repoRoot,
    stdio: "inherit",
  });
  if (res.error) throw new Error(`failed to spawn node: ${res.error.message}`);
  if (res.status !== 0) throw new Error(`${label} exited with code ${res.status}`);
}

function main() {
  const argv = process.argv.slice(2);
  const skipSync = argv.includes("--skip-sync");
  // Pass through any build-ebook-editions flags (ignore legacy --end-page;
  // render-story-pdf/epub already append the closing page by default).
  const forwarded = argv.filter(
    (a) => a !== "--skip-sync" && a !== "--end-page",
  );

  if (!skipSync) {
    run("sync complete manuscript", [
      join(repoRoot, "scripts", "sync-andrea-lucas-complete-to-dist.mjs"),
    ]);
    run("sync part 2 preview", [
      join(repoRoot, "scripts", "sync-andrea-part2-preview-md.mjs"),
    ]);
    run("sync combined preview", [
      join(repoRoot, "scripts", "sync-andrea-combined-preview-md.mjs"),
    ]);
  }

  const buildArgs = [
    join(repoRoot, "scripts", "build-ebook-editions.mjs"),
    "--andrea",
    "--rebuild-covers",
    "--no-password",
    ...forwarded,
  ];
  run("build 6-copy edition sets (Full Pair, Part 1, Part 2)", buildArgs);
}

try {
  main();
} catch (err) {
  console.error(`[publish:andrea-lucas] ${err.message}`);
  process.exit(1);
}
