/**
 * Fit copy-edit snippets to the entire sentence containing the typo.
 * If the typo spans multiple sentences, include that entire span.
 */

import {
  apostropheVariants,
  findSnippet,
  findSnippetIndexes,
} from "./google-auth.mjs";

const ABBREVIATIONS = new Set([
  "mr", "mrs", "ms", "dr", "st", "jr", "sr", "vs", "etc", "eg", "ie",
  "prof", "gen", "sen", "rep", "gov", "sgt", "cpl", "lt", "capt",
]);

const TAG_VERBS = new Set([
  "said", "asked", "whispered", "growled", "muttered", "coughed", "smiled",
  "nodded", "laughed", "replied", "hissed", "moaned", "gasped", "shrugged",
  "sighed", "snapped", "barked", "cried", "shouted", "yelled", "mumbled",
  "stammered", "breathed", "purred", "cooed", "teased", "added", "continued",
  "interrupted", "demanded", "insisted", "agreed", "answered", "called",
  "warned", "promised", "begged", "pleaded", "whimpered", "groaned",
  "grunted", "chuckled", "giggled", "grinned", "frowned", "glared",
  "blushed", "spat", "snarled",
]);

function normalizeSnippet(text) {
  return String(text || "")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function foldText(text) {
  return String(text || "")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"');
}

function restyleProposed(current, proposed, liveCurrent) {
  if (current === liveCurrent) return proposed;
  const liveHasCurly = /[\u2018\u2019\u201C\u201D]/.test(liveCurrent);
  const variants = apostropheVariants(proposed);
  if (liveHasCurly) {
    const curly = variants.find((variant) => /[\u2018\u2019\u201C\u201D]/.test(variant));
    if (curly) return curly;
  }
  return proposed;
}

function diffCore(current, proposed) {
  const left = String(current || "");
  const right = String(proposed || "");
  let start = 0;
  while (start < left.length && start < right.length && left[start] === right[start]) start += 1;
  let leftEnd = left.length;
  let rightEnd = right.length;
  while (leftEnd > start && rightEnd > start && left[leftEnd - 1] === right[rightEnd - 1]) {
    leftEnd -= 1;
    rightEnd -= 1;
  }
  return {
    start,
    end: leftEnd,
    oldCore: left.slice(start, leftEnd),
    newCore: right.slice(start, rightEnd),
  };
}

function applyEdit(windowText, windowStart, hitStart, hitEnd, newCore) {
  const relStart = hitStart - windowStart;
  const relEnd = hitEnd - windowStart;
  if (relStart < 0 || relEnd < relStart || relEnd > windowText.length) return "";
  return windowText.slice(0, relStart) + newCore + windowText.slice(relEnd);
}

function locateCurrent(text, current) {
  const found = findSnippet(text, current);
  if (found.count === 1) return found;
  if (found.count > 1) return found;
  const folded = findSnippet(foldText(text), foldText(current));
  if (folded.count === 1) {
    return { ...folded, variant: text.slice(folded.index, folded.index + current.length) };
  }
  return found;
}

function isQuote(ch) {
  return ch === '"' || ch === "'" || ch === "“" || ch === "”" || ch === "‘" || ch === "’";
}

function isTerminator(ch) {
  return ch === "." || ch === "!" || ch === "?";
}

function lineStartAt(text, index) {
  const line = text.lastIndexOf("\n", Math.max(0, index - 1));
  return line === -1 ? 0 : line + 1;
}

function lineEndAt(text, index) {
  const line = text.indexOf("\n", index);
  return line === -1 ? text.length : line;
}

function isHeadingLine(line) {
  return /^Chapter\s+\d+/i.test(String(line || "").trim())
    || String(line || "").trim() === "Table of Contents:";
}

function lineEndsSentence(line) {
  return /[.!?…"”"]$/.test(String(line || "").trim());
}

function isHardBreakBefore(text, newlineIndex) {
  if (newlineIndex < 0) return true;
  if (text[newlineIndex] !== "\n") return false;
  if (text[newlineIndex + 1] === "\n" || text[newlineIndex - 1] === "\n") return true;
  const line = text.slice(lineStartAt(text, newlineIndex), newlineIndex);
  return !line.trim() || isHeadingLine(line) || lineEndsSentence(line);
}

function paragraphStart(text, index) {
  const at = Math.max(0, Math.min(text.length, index));
  let i = at;
  while (i > 0) {
    if (text[i - 1] === "\n" && isHardBreakBefore(text, i - 1)) return i;
    i -= 1;
  }
  return 0;
}

function paragraphEnd(text, index) {
  const at = Math.max(0, Math.min(text.length, index));
  for (let i = at; i < text.length; i += 1) {
    if (text[i] === "\n" && isHardBreakBefore(text, i)) return i;
  }
  return text.length;
}

function previousWord(text, index) {
  let i = index;
  while (i > 0 && /[A-Za-z]/.test(text[i - 1])) i -= 1;
  return text.slice(i, index).toLowerCase();
}

function skipClosingQuotes(text, index) {
  let i = index;
  while (i < text.length && isQuote(text[i])) i += 1;
  return i;
}

function nextNonSpace(text, index) {
  let i = index;
  while (i < text.length && (text[i] === " " || text[i] === "\t")) i += 1;
  return i;
}

function isEllipsisDot(text, index) {
  if (text[index] !== ".") return false;
  return text[index - 1] === "." || text[index + 1] === "." || text[index - 1] === "…" || text[index + 1] === "…";
}

function isSentenceEndAt(text, index) {
  const ch = text[index];
  if (ch === "…") {
    const after = skipClosingQuotes(text, index + 1);
    const next = nextNonSpace(text, after);
    if (next >= text.length || text[next] === "\n") return true;
    if (/[a-z]/.test(text[next])) return false;
    if (after > index + 1 && looksLikeDialogueTag(text, next)) return false;
    return /[A-Z“"‘']/.test(text[next]);
  }
  if (!isTerminator(ch)) return false;
  if (ch === "." && isEllipsisDot(text, index) && text[index + 1] === ".") return false;
  if (ch === "." && /\d/.test(text[index - 1] || "") && /\d/.test(text[index + 1] || "")) return false;
  if (ch === "." && ABBREVIATIONS.has(previousWord(text, index))) return false;

  const afterQuotes = skipClosingQuotes(text, index + 1);
  const next = nextNonSpace(text, afterQuotes);
  if (next >= text.length || text[next] === "\n") return true;
  if (/[a-z]/.test(text[next])) return false;
  if (afterQuotes > index + 1 && looksLikeDialogueTag(text, next)) return false;
  return true;
}

function looksLikeDialogueTag(text, index) {
  const slice = text.slice(index, Math.min(text.length, index + 48));
  const words = slice.trim().split(/\s+/).slice(0, 4).map((word) => word.replace(/[^A-Za-z']/g, "").toLowerCase());
  return words.some((word) => TAG_VERBS.has(word));
}

function sentenceStart(text, index) {
  const paraStart = paragraphStart(text, index);
  let i = Math.max(paraStart, Math.min(text.length, index));
  while (i > paraStart) {
    const prev = i - 1;
    if (isSentenceEndAt(text, prev)) {
      let start = skipClosingQuotes(text, prev + 1);
      start = nextNonSpace(text, start);
      if (start <= index) return start;
    }
    i -= 1;
  }
  return paraStart;
}

function sentenceEnd(text, index) {
  const paraEnd = paragraphEnd(text, index);
  let i = Math.max(0, Math.min(text.length - 1, index));
  while (i < paraEnd) {
    if (isSentenceEndAt(text, i)) {
      return skipClosingQuotes(text, i + 1);
    }
    i += 1;
  }
  return paraEnd;
}

function sentenceWindow(text, hitStart, hitEnd) {
  const startAt = Math.max(0, Math.min(text.length, hitStart));
  const endAt = Math.max(startAt, Math.min(text.length, hitEnd > hitStart ? hitEnd - 1 : hitStart));
  let start = sentenceStart(text, startAt);
  let end = sentenceEnd(text, endAt);
  while (start < end && /\s/.test(text[start])) start += 1;
  while (end > start && /\s/.test(text[end - 1])) end -= 1;
  return {
    start,
    end,
    snippet: text.slice(start, end),
  };
}

export function expandSnippetPair(docText, current, proposed) {
  const text = String(docText || "");
  const before = String(current || "");
  const after = String(proposed || "");
  if (!text || !before || !after || before === after) {
    return { current: before, proposed: after, expanded: false };
  }

  const found = locateCurrent(text, before);
  const liveCurrent = found.count === 1 ? found.variant : before;
  const liveProposed = found.count === 1 ? restyleProposed(before, after, liveCurrent) : after;
  const core = diffCore(liveCurrent, liveProposed);
  let hitStart = -1;
  let hitEnd = -1;
  if (found.count === 1) {
    hitStart = found.index + core.start;
    hitEnd = found.index + core.end;
  } else {
    const needle = (core.oldCore || before).trim() || before;
    const coreFound = locateCurrent(text, needle);
    if (coreFound.count !== 1) {
      const fallback = locateCurrent(text, before);
      if (fallback.count !== 1) {
        return { current: before, proposed: after, expanded: false, found: found.count };
      }
      hitStart = fallback.index;
      hitEnd = fallback.index + fallback.variant.length;
    } else {
      hitStart = coreFound.index;
      hitEnd = coreFound.index + (core.oldCore ? coreFound.variant.length : 0);
      if (!core.oldCore) {
        hitStart = coreFound.index + core.start;
        hitEnd = hitStart;
      }
    }
  }

  const spanStart = found.count === 1 ? found.index : hitStart;
  const spanEnd = found.count === 1
    ? found.index + liveCurrent.length
    : (hitEnd > hitStart ? hitEnd : hitStart + 1);
  const window = sentenceWindow(
    text,
    Math.min(spanStart, hitStart),
    Math.max(spanEnd, hitEnd > hitStart ? hitEnd : hitStart + 1),
  );
  const sentenceCurrent = window.snippet;
  const sentenceProposed = applyEdit(sentenceCurrent, window.start, hitStart, hitEnd, core.newCore);
  if (!sentenceCurrent || !sentenceProposed || sentenceCurrent === sentenceProposed) {
    return { current: liveCurrent, proposed: liveProposed, expanded: liveCurrent !== before, found: found.count };
  }
  return {
    current: sentenceCurrent,
    proposed: sentenceProposed,
    expanded: sentenceCurrent !== before || sentenceProposed !== after,
    found: 1,
  };
}

export function expandErrors(docText, errors) {
  return (errors || []).map((raw) => {
    const current = String(raw.current ?? raw.before ?? "").trim();
    const proposed = String(raw.proposed ?? raw.after ?? "").trim();
    const expanded = expandSnippetPair(docText, current, proposed);
    return {
      ...raw,
      current: expanded.current,
      proposed: expanded.proposed,
      sourceCurrent: raw.sourceCurrent || current,
      sourceProposed: raw.sourceProposed || proposed,
    };
  });
}

function samePostedFix(leftCurrent, leftProposed, rightCurrent, rightProposed) {
  return normalizeSnippet(leftCurrent) === normalizeSnippet(rightCurrent)
    && normalizeSnippet(leftProposed) === normalizeSnippet(rightProposed);
}

function relatedFix(leftCurrent, leftProposed, rightCurrent, rightProposed) {
  const leftFrom = normalizeSnippet(leftCurrent);
  const leftTo = normalizeSnippet(leftProposed);
  const rightFrom = normalizeSnippet(rightCurrent);
  const rightTo = normalizeSnippet(rightProposed);
  if (!leftFrom || !rightFrom) return false;
  if (leftFrom === rightFrom && leftTo === rightTo) return true;
  const shorter = leftFrom.length <= rightFrom.length
    ? { from: leftFrom, to: leftTo, otherFrom: rightFrom, otherTo: rightTo }
    : { from: rightFrom, to: rightTo, otherFrom: leftFrom, otherTo: leftTo };
  if (shorter.from.length < 12) return false;
  return shorter.otherFrom.includes(shorter.from) && shorter.otherTo.includes(shorter.to);
}

function occurrenceOverlaps(docText, snippet, hitStart, hitEnd) {
  const found = findSnippetIndexes(docText, snippet);
  return found.indexes.some((index) => {
    const end = index + found.variant.length;
    return index < hitEnd && hitStart < end;
  });
}

export function errorAlreadyKnown(bucket, raw, docText) {
  const current = String(raw.current ?? raw.before ?? "").trim();
  const proposed = String(raw.proposed ?? raw.after ?? "").trim();
  const sourceCurrent = String(raw.sourceCurrent || current).trim();
  const sourceProposed = String(raw.sourceProposed || proposed).trim();
  const knownItems = [...(bucket.open || []), ...(bucket.done || [])];

  for (const item of knownItems) {
    if (samePostedFix(item.sourceCurrent || item.current, item.sourceProposed || item.proposed, sourceCurrent, sourceProposed)) {
      return item;
    }
    if (samePostedFix(item.current, item.proposed, current, proposed)) return item;
  }

  if (!docText) {
    for (const item of knownItems) {
      if (relatedFix(item.current, item.proposed, current, proposed)) return item;
      if (relatedFix(item.sourceCurrent || item.current, item.sourceProposed || item.proposed, sourceCurrent, sourceProposed)) {
        return item;
      }
    }
    return null;
  }

  const located = findSnippet(docText, sourceCurrent).count === 1
    ? findSnippet(docText, sourceCurrent)
    : findSnippet(docText, current);
  if (located.count !== 1) return null;
  const hitStart = located.index;
  const hitEnd = located.index + located.variant.length;
  for (const item of knownItems) {
    const existingSnippet = item.sourceCurrent || item.current;
    if (!occurrenceOverlaps(docText, existingSnippet, hitStart, hitEnd)
      && !occurrenceOverlaps(docText, item.current, hitStart, hitEnd)) {
      continue;
    }
    if (
      relatedFix(item.current, item.proposed, current, proposed)
      || relatedFix(existingSnippet, item.sourceProposed || item.proposed, sourceCurrent, sourceProposed)
      || normalizeSnippet(item.why) === normalizeSnippet(raw.why)
    ) {
      return item;
    }
  }
  return null;
}
