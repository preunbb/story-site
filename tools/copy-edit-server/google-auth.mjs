/**
 * Local Google Docs auth. Prefers the existing workspace-mcp user token
 * on this machine, then the copy-edit-server OAuth files.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { OAuth2Client } from "google-auth-library";
import { google } from "googleapis";

import {
  getAuthorizedClient as getCopyEditClient,
  loadCredentials as loadCopyEditCredentials,
} from "./google-docs.mjs";

const MCP_EMAIL = process.env.USER_GOOGLE_EMAIL || "boozlejam@gmail.com";
const MCP_CRED_PATH = join(
  homedir(),
  ".google_workspace_mcp",
  "credentials",
  `${MCP_EMAIL}.json`,
);

function loadMcpCredentials() {
  if (!existsSync(MCP_CRED_PATH)) return null;
  try {
    return JSON.parse(readFileSync(MCP_CRED_PATH, "utf8"));
  } catch {
    return null;
  }
}

function saveMcpCredentials(creds) {
  writeFileSync(MCP_CRED_PATH, JSON.stringify(creds, null, 2), "utf8");
}

export function googleAuthStatus(port) {
  const mcp = loadMcpCredentials();
  let copyEditCredentials = false;
  try {
    copyEditCredentials = !loadCopyEditCredentials().error;
  } catch {
    copyEditCredentials = false;
  }
  return {
    mcpToken: Boolean(mcp?.refresh_token || mcp?.token),
    mcpPath: MCP_CRED_PATH,
    copyEditCredentials,
    copyEditToken: Boolean(getCopyEditClient(port)),
  };
}

let cachedAuth = null;
let cachedAuthExpiry = 0;

function clientExpiryMs(client) {
  const expiry = Number(client?.credentials?.expiry_date || 0);
  return Number.isFinite(expiry) ? expiry : 0;
}

export async function getDocsAuth(port) {
  if (cachedAuth && cachedAuthExpiry > Date.now() + 60_000) {
    return cachedAuth;
  }

  const mcp = loadMcpCredentials();
  if (mcp?.client_id && mcp?.client_secret && (mcp.refresh_token || mcp.token)) {
    const client = new OAuth2Client({
      clientId: mcp.client_id,
      clientSecret: mcp.client_secret,
    });
    const expiryRaw = mcp.expiry ? String(mcp.expiry) : "";
    const expiryMs = expiryRaw
      ? Date.parse(/Z$|[+-]\d\d:\d\d$/.test(expiryRaw) ? expiryRaw : `${expiryRaw}Z`)
      : 0;
    client.setCredentials({
      access_token: mcp.token,
      refresh_token: mcp.refresh_token,
      expiry_date: expiryMs || 0,
      token_type: "Bearer",
    });
    client.on("tokens", (tokens) => {
      const next = { ...loadMcpCredentials() };
      if (tokens.access_token) next.token = tokens.access_token;
      if (tokens.refresh_token) next.refresh_token = tokens.refresh_token;
      if (tokens.expiry_date) next.expiry = new Date(tokens.expiry_date).toISOString();
      saveMcpCredentials(next);
      cachedAuthExpiry = Number(tokens.expiry_date || 0) || cachedAuthExpiry;
    });
    if (!mcp.token || !expiryMs || expiryMs < Date.now() + 60_000) {
      await client.refreshAccessToken();
    }
    cachedAuth = client;
    cachedAuthExpiry = clientExpiryMs(client) || Date.now() + 50 * 60_000;
    return client;
  }

  const fallback = getCopyEditClient(port);
  if (fallback) {
    cachedAuth = fallback;
    cachedAuthExpiry = clientExpiryMs(fallback) || Date.now() + 50 * 60_000;
    return fallback;
  }
  cachedAuth = null;
  cachedAuthExpiry = 0;
  return null;
}

function walkTextRuns(content, visit) {
  for (const el of content || []) {
    if (el.paragraph) {
      for (const pe of el.paragraph.elements || []) {
        if (pe.textRun?.content) visit(pe);
      }
    }
    if (el.table) {
      for (const row of el.table.tableRows || []) {
        for (const cell of row.tableCells || []) walkTextRuns(cell.content, visit);
      }
    }
  }
}

/**
 * Plain text plus UTF-16 Docs indexes for every character.
 * documents.get can see strings that replaceAllText later misses, including
 * snippets with two or more Unicode ellipsis characters.
 */
export function indexDocument(doc) {
  const pieces = [];
  const starts = [];
  const ends = [];
  const styles = [];
  walkTextRuns(doc.body?.content, (run) => {
    const content = run.textRun.content;
    const base = Number(run.startIndex || 0);
    const style = run.textRun.textStyle || {};
    for (let i = 0; i < content.length; i += 1) {
      starts.push(base + i);
      ends.push(base + i + 1);
      styles.push(style);
    }
    pieces.push(content);
  });
  return { text: pieces.join(""), starts, ends, styles };
}

export function extractDocText(doc) {
  return indexDocument(doc).text;
}

export function rangeForSnippet(indexed, index, length) {
  if (!indexed || index < 0 || length <= 0) return null;
  const last = index + length - 1;
  const startIndex = indexed.starts[index];
  const endIndex = indexed.ends[last];
  if (!Number.isInteger(startIndex) || !Number.isInteger(endIndex)) return null;
  if (endIndex - startIndex !== length) return null;
  if (indexed.text.slice(index, index + length).length !== length) return null;
  return { startIndex, endIndex };
}

export async function fetchLiveDoc(auth, documentId) {
  const docs = google.docs({ version: "v1", auth });
  const res = await docs.documents.get({ documentId });
  const indexed = indexDocument(res.data);
  return {
    title: res.data.title || "",
    text: indexed.text,
    doc: res.data,
    indexed,
  };
}

export async function fetchDocPlainText(auth, documentId) {
  const live = await fetchLiveDoc(auth, documentId);
  return {
    title: live.title,
    text: live.text,
  };
}

export function apostropheVariants(text) {
  const straight = text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
  const curlyClose = straight.replace(/'/g, "\u2019").replace(/"/g, "\u201D");
  let openDouble = true;
  let openSingle = true;
  const curlyPaired = [...straight].map((ch) => {
    if (ch === '"') {
      const next = openDouble ? "\u201C" : "\u201D";
      openDouble = !openDouble;
      return next;
    }
    if (ch === "'") {
      const next = openSingle ? "\u2018" : "\u2019";
      openSingle = !openSingle;
      return next;
    }
    return ch;
  }).join("");
  return [...new Set([text, straight, curlyClose, curlyPaired])];
}

function alreadyApplied(docText, after) {
  return findSnippet(docText, after).count >= 1;
}

function foldNbsp(text) {
  return String(text || "").replace(/\u00a0/g, " ");
}

/** Drop markdown emphasis markers that synced story text keeps but Docs plain text does not. */
export function stripCopyEditMarkup(text) {
  return String(text || "")
    .replace(/<[^>]+>/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1");
}

export function normalizeForMatch(text) {
  return foldNbsp(stripCopyEditMarkup(text));
}

function collectIndexes(docText, variant) {
  const indexes = [];
  let from = 0;
  while (from <= docText.length) {
    const index = docText.indexOf(variant, from);
    if (index === -1) break;
    indexes.push(index);
    from = index + Math.max(1, variant.length);
  }
  return indexes;
}

function searchSnippet(docText, snippet) {
  for (const variant of apostropheVariants(snippet)) {
    const indexes = collectIndexes(docText, variant);
    if (indexes.length) {
      return {
        variant,
        indexes,
        matchedLength: variant.length,
      };
    }
  }
  return null;
}

export function findSnippetIndexes(docText, snippet) {
  const exact = searchSnippet(docText, snippet);
  if (exact) {
    return {
      variant: docText.slice(exact.indexes[0], exact.indexes[0] + exact.matchedLength),
      indexes: exact.indexes,
      normalized: false,
    };
  }

  const normalized = normalizeForMatch(snippet);
  const foldedDoc = foldNbsp(docText);
  if (normalized !== snippet || foldedDoc !== docText) {
    const found = searchSnippet(foldedDoc, normalized);
    if (found) {
      return {
        variant: docText.slice(found.indexes[0], found.indexes[0] + found.matchedLength),
        indexes: found.indexes,
        normalized: true,
      };
    }
  }
  return { variant: snippet, indexes: [], normalized: false };
}

export function findSnippet(docText, snippet) {
  const found = findSnippetIndexes(docText, snippet);
  if (!found.indexes.length) return { variant: snippet, count: 0, index: -1, normalized: false };
  return {
    variant: found.variant,
    count: found.indexes.length === 1 ? 1 : 2,
    index: found.indexes[0],
    normalized: Boolean(found.normalized),
  };
}

function snippetError(found) {
  if (found.count === 0) return "Could not find the current text in the Google Doc.";
  if (found.count > 1) {
    return "That current text appears more than once in the doc. The error needs a longer unique snippet.";
  }
  return null;
}

function rangesOverlap(left, right) {
  return left.index < right.index + right.variant.length
    && right.index < left.index + left.variant.length;
}

function changedRange(before, after) {
  let prefix = 0;
  const minLen = Math.min(before.length, after.length);
  while (prefix < minLen && before[prefix] === after[prefix]) prefix += 1;
  let suffix = 0;
  while (
    suffix < before.length - prefix
    && suffix < after.length - prefix
    && before[before.length - 1 - suffix] === after[after.length - 1 - suffix]
  ) {
    suffix += 1;
  }
  return {
    prefix,
    deleteLength: before.length - prefix - suffix,
    insertText: after.slice(prefix, after.length - suffix),
  };
}

function emphasisStyle(style) {
  return {
    bold: Boolean(style?.bold),
    italic: Boolean(style?.italic),
    underline: Boolean(style?.underline),
    strikethrough: Boolean(style?.strikethrough),
  };
}

function sameEmphasis(left, right) {
  return left.bold === right.bold
    && left.italic === right.italic
    && left.underline === right.underline
    && left.strikethrough === right.strikethrough;
}

function sourceStyleIndex(indexed, item, change, insertOffset) {
  if (change.deleteLength > 0) {
    return item.index + change.prefix + Math.min(insertOffset, change.deleteLength - 1);
  }
  const at = item.index + change.prefix;
  if (at > 0 && (at >= indexed.text.length || indexed.text[at] === "\n")) return at - 1;
  return Math.max(0, Math.min(at, indexed.styles.length - 1));
}

function styleRequests(indexed, item, change, startIndex) {
  if (!change.insertText || !indexed?.styles?.length) return [];
  const requests = [];
  let runStart = 0;
  let runStyle = emphasisStyle(indexed.styles[sourceStyleIndex(indexed, item, change, 0)]);
  for (let i = 1; i <= change.insertText.length; i += 1) {
    const nextStyle = i < change.insertText.length
      ? emphasisStyle(indexed.styles[sourceStyleIndex(indexed, item, change, i)])
      : null;
    if (nextStyle && sameEmphasis(runStyle, nextStyle)) continue;
    requests.push({
      updateTextStyle: {
        range: {
          startIndex: startIndex + runStart,
          endIndex: startIndex + i,
        },
        textStyle: runStyle,
        fields: "bold,italic,underline,strikethrough",
      },
    });
    runStart = i;
    runStyle = nextStyle;
  }
  return requests;
}

function replacementRequests(item, indexed) {
  const change = changedRange(item.variant, item.after);
  const startIndex = item.range.startIndex + change.prefix;
  const requests = [];
  if (change.deleteLength > 0) {
    requests.push({
      deleteContentRange: {
        range: {
          startIndex,
          endIndex: startIndex + change.deleteLength,
        },
      },
    });
  }
  if (change.insertText) {
    requests.push({
      insertText: {
        location: { index: startIndex },
        text: change.insertText,
      },
    });
    requests.push(...styleRequests(indexed, item, change, startIndex));
  }
  return requests;
}

/**
 * Replace unique snippets in the live Google Doc.
 * Locates each snippet in documents.get, then edits that exact range.
 * replaceAllText is not used: it returns 0 matches for search strings that
 * contain two or more `…` characters even when the live Doc still has the text.
 * Never uses a cached copy of the document text.
 */
export async function replaceUniqueTexts(auth, documentId, edits) {
  const docs = google.docs({ version: "v1", auth });
  const live = await fetchLiveDoc(auth, documentId);
  const { text, indexed } = live;
  const failed = [];
  const ready = [];
  const applied = [];

  for (const edit of edits || []) {
    const found = findSnippet(text, edit.before);
    if (found.count === 1) {
      const range = rangeForSnippet(indexed, found.index, found.variant.length);
      if (!range) {
        failed.push({
          ...edit,
          error: "Could not map that text to a Google Doc range.",
        });
        continue;
      }
      ready.push({
        ...edit,
        after: found.normalized ? normalizeForMatch(edit.after) : edit.after,
        variant: found.variant,
        index: found.index,
        range,
      });
      continue;
    }
    if (found.count === 0 && alreadyApplied(text, edit.after)) {
      applied.push({ ...edit, variant: edit.before, alreadyApplied: true });
      continue;
    }
    failed.push({
      ...edit,
      error: snippetError(found) || "Could not find the current text in the Google Doc.",
    });
  }

  const accepted = [];
  for (const item of [...ready].sort((a, b) => b.variant.length - a.variant.length)) {
    const overlap = accepted.find((other) => rangesOverlap(item, other));
    if (overlap) {
      failed.push({
        ...item,
        error: "This snippet overlaps another change in the same batch.",
      });
      continue;
    }
    accepted.push(item);
  }

  if (!accepted.length) return { applied, failed };

  const ordered = [...accepted].sort((a, b) => b.range.startIndex - a.range.startIndex);
  const requests = ordered.flatMap((item) => replacementRequests(item, indexed));
  if (requests.length) {
    await docs.documents.batchUpdate({
      documentId,
      requestBody: { requests },
    });
  }

  const verified = await fetchDocPlainText(auth, documentId);
  for (const item of accepted) {
    const currentLeft = findSnippet(verified.text, item.before).count;
    const proposedReady = alreadyApplied(verified.text, item.after);
    if (proposedReady && (currentLeft === 0 || item.after.includes(item.before))) {
      applied.push(item);
      continue;
    }
    failed.push({
      ...item,
      error: "The Google Doc did not replace that text.",
    });
  }
  return { applied, failed };
}

/**
 * Replace a unique snippet in the live Google Doc. Refuses if the text is
 * missing or appears more than once.
 */
export async function replaceUniqueText(auth, documentId, before, after) {
  const result = await replaceUniqueTexts(auth, documentId, [{ before, after }]);
  if (!result.applied.length) {
    throw new Error(result.failed[0]?.error || "Could not apply that change in the Google Doc.");
  }
  return { replaced: result.applied[0].variant };
}
