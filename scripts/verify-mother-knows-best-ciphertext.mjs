#!/usr/bin/env node
/**
 * Ensure committed MKB ciphertext matches local synced markdown (gitignored 60.md).
 * Used by pre-commit when SKIP_STORY_SYNC=1 and after sync by convention.
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { verifyMotherKnowsBestCiphertext } from "./lib/mother-knows-best-ciphertext.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const result = verifyMotherKnowsBestCiphertext(repoRoot);
if (!result.ok) {
  console.error("[mkb-ciphertext]", result.message);
  process.exit(1);
}
console.log("[mkb-ciphertext] ok (matches assets/stories/60.md)");