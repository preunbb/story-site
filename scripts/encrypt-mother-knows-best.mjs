#!/usr/bin/env node
/**
 * Encrypt Mother Knows Best (story #60) for the password reader.
 *
 * Input: assets/stories/60.md (gitignored; run `npm run sync -- --only=60` first)
 * Output: assets/stories/mother-knows-best.enc.json
 *
 * Usage: MOTHER_KNOWS_BEST_READER_PASSWORD=… node scripts/encrypt-mother-knows-best.mjs
 * Skips rewrite when sourceSha256 already matches (see scripts/lib/mother-knows-best-ciphertext.mjs).
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvLocal } from "./lib/load-env-local.mjs";
import {
  MKB_GATE_DOMAIN,
  MKB_KEY_DOMAIN,
  mkbCiphertextPath,
  refreshMotherKnowsBestCiphertext,
} from "./lib/mother-knows-best-ciphertext.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
loadEnvLocal(repoRoot);

const result = refreshMotherKnowsBestCiphertext(repoRoot, process.env);
if (result.status === "missing-md") {
  console.error(
    `Missing assets/stories/60.md\nRun: node scripts/sync-stories.mjs --only=60`,
  );
  process.exit(1);
}
if (result.status === "missing-password") {
  console.error("Missing MOTHER_KNOWS_BEST_READER_PASSWORD");
  process.exit(1);
}

const outPath = mkbCiphertextPath(repoRoot);
if (result.status === "unchanged") {
  console.log("Unchanged", outPath, `(sourceSha256 ${result.sourceSha256})`);
} else {
  console.log("Wrote", outPath);
  console.log("sourceSha256:", result.sourceSha256);
  console.log("passwordGateHash:", result.gateHash);
}
console.log("passwordGateDomain:", MKB_GATE_DOMAIN);
console.log("passwordKeyDomain:", MKB_KEY_DOMAIN);