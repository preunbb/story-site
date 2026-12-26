/**
 * Local-only copy-editing UI for Drive-backed stories.
 * Binds to 127.0.0.1 only.
 */

import express from "express";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createContext, Script } from "node:vm";

import {
  makeTurndown,
  fetchMarkdownFromPublishUrl,
} from "../../scripts/lib/published-doc-markdown.mjs";
import { loadEnvLocal } from "../../scripts/lib/load-env-local.mjs";

import { analyzeStory, availableModel } from "./analyze.mjs";
import {
  fetchDocPlainText,
  getDocsAuth,
  googleAuthStatus,
  replaceUniqueText,
  replaceUniqueTexts,
} from "./google-auth.mjs";
import { expandErrors } from "./snippets.mjs";
import {
  ensureCategories,
  findOpen,
  loadState,
  markStoryClean,
  mergeErrors,
  setWontFix,
  moveToDone,
  REPO_ROOT,
  saveState,
  storyBucket,
} from "./store.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STORIES_JS = join(REPO_ROOT, "data", "stories.js");
const DRIVE_IDS_JSON = join(REPO_ROOT, "dist", "drive_doc_ids.json");

loadEnvLocal(REPO_ROOT);

const PORT = Number(process.env.COPY_EDIT_PORT || 8742);
const HOST = "127.0.0.1";

let storiesCache = null;
let storiesMtime = 0;

function loadStories() {
  const mtime = statSync(STORIES_JS).mtimeMs;
  if (storiesCache && mtime === storiesMtime) return storiesCache;
  const code = readFileSync(STORIES_JS, "utf8");
  const sandbox = { window: {} };
  createContext(sandbox);
  new Script(code, { filename: "data/stories.js" }).runInContext(sandbox);
  const stories = sandbox.window.DATA_STORIES;
  if (!Array.isArray(stories)) {
    throw new Error("data/stories.js did not populate window.DATA_STORIES");
  }
  // Part 1 / Part 2 are catalog aliases of the combined Andrea and Lucas doc.
  // Copy-edit only the full version (story 62).
  storiesCache = stories.filter((story) => {
    const id = String(story.id);
    return id !== "43" && id !== "47";
  });
  storiesMtime = mtime;
  return storiesCache;
}

const documentLocks = new Map();
let mutationChain = Promise.resolve();

async function withLock(locks, key, work) {
  const previous = locks.get(key) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => {
    release = resolve;
  });
  locks.set(
    key,
    previous.then(() => current).catch(() => current),
  );
  await previous.catch(() => {});
  try {
    return await work();
  } finally {
    release();
  }
}

async function withDocumentLock(documentId, work) {
  return withLock(documentLocks, documentId, work);
}

async function withMutationLock(work) {
  const previous = mutationChain;
  let release;
  mutationChain = new Promise((resolve) => {
    release = resolve;
  });
  await previous.catch(() => {});
  try {
    return await work();
  } finally {
    release();
  }
}

function applyDriveDocId(byId, storyId, docId) {
  const id = String(docId || "").trim();
  if (!id) return;
  const key = String(storyId);
  const prev = byId.get(key) || { story_id: Number(storyId) || storyId };
  byId.set(key, {
    ...prev,
    drive_doc_id: id,
    edit_url: `https://docs.google.com/document/d/${id}/edit`,
  });
}

function loadDriveMappings() {
  const byId = new Map();
  if (existsSync(DRIVE_IDS_JSON)) {
    try {
      const j = JSON.parse(readFileSync(DRIVE_IDS_JSON, "utf8"));
      for (const row of j.mappings || []) {
        if (row.story_id != null && row.drive_doc_id) {
          byId.set(String(row.story_id), row);
        }
      }
    } catch {
      /* ignore */
    }
  }

  // Premium / unreleased edit IDs stay in gitignored .env.local.
  applyDriveDocId(byId, 43, process.env.ANDREA_LUCAS_EDIT_DOC_ID);
  applyDriveDocId(byId, 47, process.env.ANDREA_LUCAS_EDIT_DOC_ID);
  applyDriveDocId(byId, 62, process.env.ANDREA_LUCAS_EDIT_DOC_ID);
  applyDriveDocId(byId, 49, process.env.BEREAVEMENT_EDIT_DOC_ID);
  for (const [key, value] of Object.entries(process.env)) {
    const match = /^STORY_(\d+)_DRIVE_DOC_ID$/.exec(key);
    if (match) applyDriveDocId(byId, match[1], value);
  }
  return byId;
}

function storyMeta(story, driveMap) {
  const mapping = driveMap.get(String(story.id)) || null;
  return {
    id: story.id,
    title: story.title,
    driveUrl: story.driveUrl || mapping?.publish_url || null,
    driveDocId: mapping?.drive_doc_id || null,
    editUrl: mapping?.edit_url || (mapping?.drive_doc_id
      ? `https://docs.google.com/document/d/${mapping.drive_doc_id}/edit`
      : null),
  };
}

async function loadStoryText(story, driveMap, auth) {
  const mapping = driveMap.get(String(story.id));
  if (auth && mapping?.drive_doc_id) {
    const doc = await fetchDocPlainText(auth, mapping.drive_doc_id);
    return { text: doc.text, source: "google-doc", title: doc.title };
  }
  const mdPath = join(REPO_ROOT, "assets", "stories", `${story.id}.md`);
  if (existsSync(mdPath)) {
    return { text: readFileSync(mdPath, "utf8"), source: "local-md", title: story.title };
  }
  const publishUrl = story.driveUrl || mapping?.publish_url;
  if (publishUrl) {
    const markdown = await fetchMarkdownFromPublishUrl(publishUrl, makeTurndown());
    return { text: markdown, source: "published-doc", title: story.title };
  }
  throw new Error("No Google Doc or local markdown found for this story.");
}

function numericStoryId(storyId) {
  return Number.isFinite(Number(storyId)) ? Number(storyId) : storyId;
}

function findStory(stories, storyId) {
  if (storyId == null || storyId === "") return null;
  return stories.find((s) => String(s.id) === String(storyId)) || null;
}

function implementFailedRow({ story, storyId, item, errorId, error, current }) {
  return {
    id: errorId || item?.id,
    storyId: story?.id ?? storyId ?? null,
    storyTitle: story?.title || null,
    category: item?.category || null,
    why: item?.why || null,
    categoryLabel: item?.categoryLabel || null,
    current: current ?? item?.current,
    error,
  };
}

function findOpenLocation(state, errorId, storyId) {
  if (storyId != null && storyId !== "") {
    const bucket = storyBucket(state, storyId);
    const item = findOpen(bucket, errorId);
    return item ? { storyId, bucket, item } : null;
  }
  for (const [id, bucket] of Object.entries(state.stories || {})) {
    const item = findOpen(bucket, errorId);
    if (item) return { storyId: id, bucket, item };
  }
  return null;
}

function publicState(state, stories, driveMap) {
  if (ensureCategories(state)) saveState(state);
  const storyRows = stories.map((s) => storyMeta(s, driveMap));
  const byId = new Map(storyRows.map((s) => [String(s.id), s]));
  const openSections = [];
  const doneSections = [];
  for (const story of storyRows) {
    const bucket = state.stories[String(story.id)] || { open: [], done: [], ignored: [], cleanAsOf: null };
    openSections.push({
      storyId: story.id,
      title: story.title,
      open: bucket.open || [],
      cleanAsOf: (bucket.open || []).length ? null : bucket.cleanAsOf || null,
      wontFix: bucket.wontFix === true,
      excluded: bucket.wontFix === true,
    });
    if (bucket?.done?.length) {
      doneSections.push({
        storyId: story.id,
        title: story.title,
        done: bucket.done,
      });
    }
  }
  openSections.sort((a, b) => {
    const rank = (s) => (s.wontFix ? 2 : s.cleanAsOf ? 1 : 0);
    if (rank(a) !== rank(b)) return rank(a) - rank(b);
    return String(a.title).localeCompare(String(b.title));
  });
  doneSections.sort((a, b) => String(a.title).localeCompare(String(b.title)));
  return {
    stories: storyRows,
    openSections,
    doneSections,
    openCount: openSections.reduce((n, section) => n + (section.wontFix ? 0 : section.open.length), 0),
  };
}

let driveMap = loadDriveMappings();
let driveMapMtime = existsSync(DRIVE_IDS_JSON) ? statSync(DRIVE_IDS_JSON).mtimeMs : 0;

function currentDriveMap() {
  const mtime = existsSync(DRIVE_IDS_JSON) ? statSync(DRIVE_IDS_JSON).mtimeMs : 0;
  if (mtime !== driveMapMtime) {
    driveMap = loadDriveMappings();
    driveMapMtime = mtime;
  }
  return driveMap;
}
const app = express();
app.use(express.json({ limit: "4mb" }));

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  }
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.static(join(__dirname, "public")));
app.use("/site", express.static(REPO_ROOT));

app.get("/api/health", async (_req, res) => {
  const auth = googleAuthStatus(PORT);
  const model = availableModel();
  let docsOk = false;
  let docsError = null;
  try {
    const client = await getDocsAuth(PORT);
    docsOk = Boolean(client);
  } catch (e) {
    docsError = String(e.message || e);
  }
  res.json({
    ok: true,
    docsOk,
    docsError,
    auth,
    model: model ? `${model.name}:${model.model}` : null,
  });
});

app.get("/api/state", (_req, res) => {
  try {
    const stories = loadStories();
    const state = loadState();
    res.json(publicState(state, stories, currentDriveMap()));
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

async function liveStoryText(story) {
  try {
    const auth = await getDocsAuth(PORT);
    const loaded = await loadStoryText(story, currentDriveMap(), auth);
    return loaded.text || "";
  } catch {
    return "";
  }
}

app.post("/api/errors", async (req, res) => {
  try {
    const stories = loadStories();
    const state = loadState();
    const story = findStory(stories, req.body?.storyId);
    if (!story) {
      res.status(400).json({ error: "Body must include storyId." });
      return;
    }
    const errors = req.body?.errors;
    if (!Array.isArray(errors)) {
      res.status(400).json({ error: "Body must be { storyId, errors: [{ current, proposed, why }] }" });
      return;
    }
    const docText = await liveStoryText(story);
    const expanded = docText ? expandErrors(docText, errors) : errors;
    const result = mergeErrors(state, story.id, expanded, req.body?.source || "agent", docText);
    saveState(state);
    res.json({ ok: true, ...result, ...publicState(state, stories, currentDriveMap()) });
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.post("/api/clean", async (req, res) => {
  try {
    const stories = loadStories();
    const story = findStory(stories, req.body?.storyId);
    if (!story) {
      res.status(400).json({ error: "Body must include storyId." });
      return;
    }
    await withMutationLock(async () => {
      const state = loadState();
      const bucket = storyBucket(state, story.id);
      const cleanAsOf = markStoryClean(bucket, req.body?.asOf);
      saveState(state);
      res.json({
        ok: true,
        storyId: story.id,
        cleanAsOf,
        ...publicState(state, stories, currentDriveMap()),
      });
    });
  } catch (e) {
    res.status(e.status || 500).json({ error: String(e.message) });
  }
});

app.post("/api/wont-fix", async (req, res) => {
  try {
    const stories = loadStories();
    const story = findStory(stories, req.body?.storyId);
    if (!story) {
      res.status(400).json({ error: "Body must include storyId." });
      return;
    }
    await withMutationLock(async () => {
      const state = loadState();
      const wontFix = setWontFix(storyBucket(state, story.id), req.body?.wontFix);
      saveState(state);
      res.json({
        ok: true,
        storyId: story.id,
        wontFix,
        ...publicState(state, stories, currentDriveMap()),
      });
    });
  } catch (e) {
    res.status(e.status || 500).json({ error: String(e.message) });
  }
});

app.post("/api/sync", async (req, res) => {
  try {
    const stories = loadStories();
    const story = findStory(stories, req.body?.storyId);
    if (!story) {
      res.status(400).json({ error: "Body must include storyId." });
      return;
    }
    const auth = await getDocsAuth(PORT);
    const loaded = await loadStoryText(story, currentDriveMap(), auth);
    const analysis = await analyzeStory(loaded.text);
    const expanded = expandErrors(loaded.text, analysis.errors);
    await withMutationLock(async () => {
      const state = loadState();
      const merged = mergeErrors(state, story.id, expanded, analysis.usedModel ? "model" : "local", loaded.text);
      saveState(state);
      res.json({
        ok: true,
        source: loaded.source,
        usedModel: analysis.usedModel,
        model: analysis.model,
        modelError: analysis.modelError,
        localCount: analysis.localCount,
        modelCount: analysis.modelCount,
        ...merged,
        ...publicState(state, stories, currentDriveMap()),
      });
    });
  } catch (e) {
    if (!res.headersSent) res.status(500).json({ error: String(e.message) });
  }
});

app.post("/api/errors/:errorId/ignore", async (req, res) => {
  try {
    await withMutationLock(async () => {
      const stories = loadStories();
      const state = loadState();
      const found = findOpenLocation(state, req.params.errorId, req.body?.storyId);
      if (!found) {
        res.status(404).json({ error: "Open error not found" });
        return;
      }
      const { bucket, item } = found;
      if (!bucket.ignored.includes(item.fingerprint)) bucket.ignored.push(item.fingerprint);
      moveToDone(bucket, item, "ignored");
      saveState(state);
      // Ignore is local only. Do not reload the Google Doc or rebuild the full queue.
      res.json({ ok: true, storyId: found.storyId, errorId: item.id });
    });
  } catch (e) {
    if (!res.headersSent) res.status(500).json({ error: String(e.message) });
  }
});

app.post("/api/implement", async (req, res) => {
  try {
    const stories = loadStories();
    const driveMap = currentDriveMap();
    const requested = Array.isArray(req.body?.items) ? req.body.items : [];
    const grouped = new Map();
    for (const row of requested) {
      const storyId = String(row?.storyId ?? "").trim();
      const errorId = String(row?.errorId ?? row?.id ?? "").trim();
      if (!storyId || !errorId) continue;
      if (!grouped.has(storyId)) grouped.set(storyId, []);
      grouped.get(storyId).push(errorId);
    }
    if (!grouped.size) {
      res.status(400).json({ error: "Body must include items: [{ storyId, errorId }]." });
      return;
    }

    const applied = [];
    const failed = [];
    for (const [storyId, errorIds] of grouped) {
      const story = findStory(stories, storyId);
      if (!story) {
        for (const errorId of errorIds) {
          failed.push(implementFailedRow({ storyId, errorId, error: "Unknown story." }));
        }
        continue;
      }
      const mapping = driveMap.get(String(story.id));
      if (!mapping?.drive_doc_id) {
        for (const errorId of errorIds) {
          failed.push(implementFailedRow({
            story,
            storyId,
            errorId,
            error: "No drive_doc_id for this story.",
          }));
        }
        continue;
      }
      await withDocumentLock(mapping.drive_doc_id, async () => {
        const preview = loadState();
        const previewBucket = storyBucket(preview, story.id);
        const items = [];
        for (const errorId of errorIds) {
          const item = findOpen(previewBucket, errorId);
          if (!item) {
            failed.push(implementFailedRow({
              story,
              storyId,
              errorId,
              error: "Open error not found",
            }));
            continue;
          }
          items.push(item);
        }
        if (!items.length) return;
        const auth = await getDocsAuth(PORT);
        if (!auth) {
          throw new Error("Google Docs auth is not available on this machine.");
        }
        const result = await replaceUniqueTexts(
          auth,
          mapping.drive_doc_id,
          items.map((item) => ({
            id: item.id,
            before: item.current,
            after: item.proposed,
          })),
        );
        await withMutationLock(async () => {
          const state = loadState();
          const bucket = storyBucket(state, story.id);
          const appliedIds = new Set(result.applied.map((row) => row.id));
          for (const item of items) {
            if (!appliedIds.has(item.id)) continue;
            const openItem = findOpen(bucket, item.id);
            if (!openItem) continue;
            const match = result.applied.find((row) => row.id === item.id);
            moveToDone(bucket, openItem, "implemented", { applied: match?.variant || item.current });
            applied.push(item.id);
          }
          saveState(state);
        });
        for (const row of result.failed) {
          const item = items.find((entry) => String(entry.id) === String(row.id));
          failed.push(implementFailedRow({
            story,
            storyId,
            item,
            errorId: row.id,
            current: row.before,
            error: row.error,
          }));
        }
      });
    }

    const state = loadState();
    res.json({
      ok: failed.length === 0,
      applied: applied.length,
      failed,
      ...publicState(state, stories, driveMap),
    });
  } catch (e) {
    if (!res.headersSent) res.status(500).json({ error: String(e.message) });
  }
});

app.post("/api/categories/implement", async (req, res) => {
  try {
    const stories = loadStories();
    const driveMap = currentDriveMap();
    const category = String(req.body?.category || "").trim();
    const story = findStory(stories, req.body?.storyId);
    if (!story) {
      res.status(400).json({ error: "Body must include storyId." });
      return;
    }
    if (!category) {
      res.status(400).json({ error: "Body must include category." });
      return;
    }
    const mapping = driveMap.get(String(story.id));
    if (!mapping?.drive_doc_id) {
      res.status(400).json({ error: "No drive_doc_id for this story." });
      return;
    }
    await withDocumentLock(mapping.drive_doc_id, async () => {
      const preview = loadState();
      ensureCategories(preview);
      const previewBucket = storyBucket(preview, story.id);
      const items = previewBucket.open.filter((item) => item.category === category);
      if (!items.length) {
        res.status(404).json({ error: "No open errors in that category." });
        return;
      }
      const auth = await getDocsAuth(PORT);
      if (!auth) {
        res.status(401).json({ error: "Google Docs auth is not available on this machine." });
        return;
      }
      const result = await replaceUniqueTexts(
        auth,
        mapping.drive_doc_id,
        items.map((item) => ({
          id: item.id,
          before: item.current,
          after: item.proposed,
        })),
      );
      await withMutationLock(async () => {
        const state = loadState();
        ensureCategories(state);
        const bucket = storyBucket(state, story.id);
        const appliedIds = new Set(result.applied.map((row) => row.id));
        for (const item of items) {
          if (!appliedIds.has(item.id)) continue;
          const openItem = findOpen(bucket, item.id);
          if (!openItem) continue;
          const applied = result.applied.find((row) => row.id === item.id);
          moveToDone(bucket, openItem, "implemented", { applied: applied?.variant || item.current });
        }
        saveState(state);
        const failed = result.failed.map((row) => {
          const item = items.find((entry) => String(entry.id) === String(row.id));
          return implementFailedRow({
            story,
            storyId: story.id,
            item,
            errorId: row.id,
            current: row.before,
            error: row.error,
          });
        });
        res.json({
          ok: failed.length === 0,
          category,
          applied: result.applied.length,
          failed,
          documentId: mapping.drive_doc_id,
          ...publicState(state, stories, driveMap),
        });
      });
    });
  } catch (e) {
    if (!res.headersSent) res.status(500).json({ error: String(e.message) });
  }
});

app.post("/api/errors/:errorId/implement", async (req, res) => {
  try {
    const stories = loadStories();
    const driveMap = currentDriveMap();
    const storyFromBody = findStory(stories, req.body?.storyId);
    const preview = loadState();
    const foundPreview = findOpenLocation(preview, req.params.errorId, req.body?.storyId);
    const story = storyFromBody || findStory(stories, foundPreview?.storyId);
    if (!story) {
      res.status(400).json({ error: "Body must include storyId." });
      return;
    }
    const mapping = driveMap.get(String(story.id));
    if (!mapping?.drive_doc_id) {
      res.status(400).json({ error: "No drive_doc_id for this story." });
      return;
    }
    await withDocumentLock(mapping.drive_doc_id, async () => {
      const preview = loadState();
      const previewBucket = storyBucket(preview, story.id);
      const item = findOpen(previewBucket, req.params.errorId);
      if (!item) {
        res.status(404).json({ error: "Open error not found" });
        return;
      }
      const auth = await getDocsAuth(PORT);
      if (!auth) {
        res.status(401).json({ error: "Google Docs auth is not available on this machine." });
        return;
      }
      const applied = await replaceUniqueText(auth, mapping.drive_doc_id, item.current, item.proposed);
      await withMutationLock(async () => {
        const state = loadState();
        const bucket = storyBucket(state, story.id);
        const openItem = findOpen(bucket, req.params.errorId);
        if (openItem) {
          moveToDone(bucket, openItem, "implemented", { applied: applied.replaced });
          saveState(state);
        }
        res.json({
          ok: true,
          documentId: mapping.drive_doc_id,
          ...publicState(state, stories, driveMap),
        });
      });
    });
  } catch (e) {
    if (!res.headersSent) res.status(500).json({ error: String(e.message) });
  }
});

app.listen(PORT, HOST, () => {
  const model = availableModel();
  const auth = googleAuthStatus(PORT);
  console.log(`
Copy-edit queue (localhost only)
  UI:     http://${HOST}:${PORT}
  Site:   http://localhost:8080/copy-edit.html
  Docs:   ${auth.mcpToken || auth.copyEditToken ? "Google auth ready" : "Google auth missing"}
  Model:  ${model ? `${model.name}:${model.model}` : "no API key — Sync runs local rules; ask the agent for a full pass"}
`);
});
