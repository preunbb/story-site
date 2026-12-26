/**
 * Persistent local copy-edit queue. Ignored fingerprints never come back.
 */

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { inferCategory } from "./category.mjs";
import { errorAlreadyKnown } from "./snippets.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = join(__dirname, "../..");
export const STATE_DIR = join(REPO_ROOT, "local", "copy-edit");
export const STATE_PATH = join(STATE_DIR, "state.json");

export function normalizeSnippet(text) {
  return String(text || "")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function fingerprint(storyId, current, proposed) {
  const raw = `${storyId}\n${normalizeSnippet(current)}\n${normalizeSnippet(proposed)}`;
  return createHash("sha256").update(raw).digest("hex").slice(0, 24);
}

function emptyStory() {
  return {
    open: [],
    done: [],
    ignored: [],
    cleanAsOf: null,
  };
}

export function normalizeAsOf(value) {
  const raw = String(value || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  return null;
}

export function todayAsOf(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function emptyState() {
  return {
    stories: {},
  };
}

export function loadState() {
  if (!existsSync(STATE_PATH)) return emptyState();
  try {
    const parsed = JSON.parse(readFileSync(STATE_PATH, "utf8"));
    if (!parsed || typeof parsed !== "object") return emptyState();
    if (!parsed.stories || typeof parsed.stories !== "object") parsed.stories = {};
    delete parsed.currentStoryId;
    return parsed;
  } catch {
    return emptyState();
  }
}

export function saveState(state) {
  mkdirSync(STATE_DIR, { recursive: true });
  const toSave = {
    stories: state?.stories && typeof state.stories === "object" ? state.stories : {},
  };
  writeFileSync(STATE_PATH, JSON.stringify(toSave, null, 2) + "\n", "utf8");
}

export function storyBucket(state, storyId) {
  const key = String(storyId);
  if (!state.stories[key]) state.stories[key] = emptyStory();
  const bucket = state.stories[key];
  if (!Array.isArray(bucket.open)) bucket.open = [];
  if (!Array.isArray(bucket.done)) bucket.done = [];
  if (!Array.isArray(bucket.ignored)) bucket.ignored = [];
  if (bucket.cleanAsOf != null) {
    bucket.cleanAsOf = normalizeAsOf(bucket.cleanAsOf);
  } else {
    bucket.cleanAsOf = null;
  }
  bucket.wontFix = bucket.wontFix === true;
  return bucket;
}

export function setWontFix(bucket, wontFix) {
  bucket.wontFix = wontFix !== false;
  return bucket.wontFix;
}

export function clearCleanIfOpen(bucket) {
  if ((bucket.open || []).length) bucket.cleanAsOf = null;
}

export function markStoryClean(bucket, asOf) {
  if ((bucket.open || []).length) {
    const err = new Error("Story still has open copy-edit items.");
    err.status = 409;
    throw err;
  }
  const date = normalizeAsOf(asOf) || todayAsOf();
  bucket.cleanAsOf = date;
  return date;
}

export function ignoredSet(bucket) {
  return new Set(bucket.ignored);
}

export function knownFingerprints(bucket) {
  const set = ignoredSet(bucket);
  for (const item of bucket.open) set.add(item.fingerprint);
  for (const item of bucket.done) set.add(item.fingerprint);
  return set;
}

export function makeErrorItem(storyId, raw, source) {
  const current = String(raw.current ?? raw.before ?? "").trim();
  const proposed = String(raw.proposed ?? raw.after ?? "").trim();
  const sourceCurrent = String(raw.sourceCurrent || current).trim();
  const sourceProposed = String(raw.sourceProposed || proposed).trim();
  const why = String(raw.why ?? raw.reason ?? "").trim();
  if (!current || !proposed || current === proposed) return null;
  const inferred = inferCategory(current, proposed, why);
  const category = inferred.id;
  const categoryLabel = inferred.label;
  const id = fingerprint(storyId, sourceCurrent, sourceProposed);
  return {
    id,
    fingerprint: id,
    current,
    proposed,
    sourceCurrent,
    sourceProposed,
    why,
    category,
    categoryLabel,
    source: source || raw.source || "manual",
    createdAt: new Date().toISOString(),
  };
}

export function ensureCategories(state) {
  let changed = false;
  for (const bucket of Object.values(state.stories || {})) {
    for (const listName of ["open", "done"]) {
      const list = bucket?.[listName];
      if (!Array.isArray(list)) continue;
      for (let i = 0; i < list.length; i += 1) {
        const inferred = inferCategory(list[i].current, list[i].proposed, list[i].why);
        const next = {
          ...list[i],
          category: inferred.id,
          categoryLabel: inferred.label,
        };
        if (next.category !== list[i].category || next.categoryLabel !== list[i].categoryLabel) {
          list[i] = next;
          changed = true;
        }
      }
    }
  }
  return changed;
}

/**
 * Merge newly found errors into the open list.
 * Ignored fingerprints are dropped forever. Already-open or already-done
 * fingerprints are left alone.
 */
export function mergeErrors(state, storyId, errors, source, docText = "") {
  const bucket = storyBucket(state, storyId);
  const known = knownFingerprints(bucket);
  const ignored = ignoredSet(bucket);
  let added = 0;
  let skippedIgnored = 0;
  let skippedKnown = 0;
  for (const raw of errors || []) {
    const item = makeErrorItem(storyId, raw, source);
    if (!item) continue;
    const existing = errorAlreadyKnown(bucket, item, docText);
    if (ignored.has(item.fingerprint) || (existing && ignored.has(existing.fingerprint))) {
      skippedIgnored += 1;
      continue;
    }
    if (known.has(item.fingerprint) || existing) {
      skippedKnown += 1;
      continue;
    }
    bucket.open.push(item);
    known.add(item.fingerprint);
    added += 1;
  }
  if (added) bucket.cleanAsOf = null;
  else clearCleanIfOpen(bucket);
  return { added, skippedIgnored, skippedKnown, open: bucket.open.length };
}

export function findOpen(bucket, errorId) {
  return bucket.open.find((item) => item.id === errorId || item.fingerprint === errorId);
}

export function moveToDone(bucket, item, status, extra = {}) {
  bucket.open = bucket.open.filter((row) => row.fingerprint !== item.fingerprint);
  bucket.done.unshift({
    ...item,
    status,
    resolvedAt: new Date().toISOString(),
    ...extra,
  });
}
