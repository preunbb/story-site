/**
 * Copy-edit categories. Two errors share a category when they have the same
 * why text. If why is missing, fall back to the kind of fix.
 */

const SMALL_CARDINALS = {
  1: "one",
  2: "two",
  3: "three",
  4: "four",
  5: "five",
  6: "six",
  7: "seven",
  8: "eight",
  9: "nine",
  10: "ten",
};

const SMALL_ORDINALS = {
  "1st": "first",
  "2nd": "second",
  "3rd": "third",
  "4th": "fourth",
  "5th": "fifth",
  "6th": "sixth",
  "7th": "seventh",
  "8th": "eighth",
  "9th": "ninth",
  "10th": "tenth",
};

const SMALL_NUMBER_RE = /(?<![\d.$])\b(10|[1-9])(st|nd|rd|th)?\b(?!,?\d)/gi;

function normalize(text) {
  return String(text || "")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function slug(text) {
  return String(text || "other")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "other";
}

function words(text) {
  return normalize(text).split(" ").filter(Boolean);
}

function stripEdgePunct(text) {
  return String(text || "").replace(/^[.?!,;:]+|[.?!,;:]+$/g, "");
}

function compact(text) {
  return normalize(text).replace(/\s+/g, "");
}

function changedSpan(current, proposed) {
  const a = words(current);
  const b = words(proposed);
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let endA = a.length - 1;
  let endB = b.length - 1;
  while (endA >= start && endB >= start && a[endA] === b[endB]) {
    endA -= 1;
    endB -= 1;
  }
  return {
    from: stripEdgePunct(a.slice(start, endA + 1).join(" ")),
    to: stripEdgePunct(b.slice(start, endB + 1).join(" ")),
  };
}

function isDialogueTagCaseFix(current, proposed) {
  const a = normalize(current);
  const b = normalize(proposed);
  if (a.toLowerCase() !== b.toLowerCase()) return false;
  if (a === b) return false;
  return /["']\s+[A-Z][a-z]+/.test(a) && /["']\s+[a-z]+/.test(b);
}

function isMissingSpaceAfterEllipsis(current, proposed) {
  const a = normalize(current);
  const b = normalize(proposed);
  if (a === b) return false;
  if (compact(a) !== compact(b)) return false;
  return /(?:…|\.\.\.)(?=\S)/.test(a) && /(?:…|\.\.\.)\s+\S/.test(b);
}

function isDialogueTagCommaFix(current, proposed) {
  const a = normalize(current);
  const b = normalize(proposed);
  return /\.\s*["']\s+[A-Z][a-z]+/.test(a) && /,\s*["']\s+[a-z]+/.test(b);
}

function isDirectAddressComma(current, proposed) {
  const a = normalize(current);
  const b = normalize(proposed);
  return /\b[A-Za-z]+ please\b/i.test(a) && /\b[A-Za-z]+, please\b/i.test(b);
}

function spellOutSmallNumbers(text) {
  return String(text || "").replace(SMALL_NUMBER_RE, (match, digits, ordinal) => {
    if (ordinal) return SMALL_ORDINALS[`${digits}${ordinal.toLowerCase()}`] || match;
    return SMALL_CARDINALS[digits] || match;
  });
}

function isSpellOutSmallNumber(current, proposed) {
  const a = normalize(current);
  const b = normalize(proposed);
  SMALL_NUMBER_RE.lastIndex = 0;
  if (!SMALL_NUMBER_RE.test(a)) return false;
  SMALL_NUMBER_RE.lastIndex = 0;
  return normalize(spellOutSmallNumbers(a)).toLowerCase() === b.toLowerCase();
}

function isAmericanSpelling(current, proposed, why) {
  if (/american spelling/i.test(why)) return true;
  const a = normalize(current).toLowerCase();
  const b = normalize(proposed).toLowerCase();
  return (
    (/\b\w+elled\b/.test(a) && /\b\w+eled\b/.test(b)) ||
    (/\b\w+elling\b/.test(a) && /\b\w+eling\b/.test(b)) ||
    (/\blabelled\b/.test(a) && /\blabeled\b/.test(b)) ||
    (/\bbejewelled\b/.test(a) && /\bbejeweled\b/.test(b))
  );
}

function whyCategory(why) {
  const label = String(why || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!label) return null;
  return {
    id: `why:${slug(label).slice(0, 120) || "other"}`,
    label,
  };
}

export function inferCategory(current, proposed, why = "") {
  const fromWhy = whyCategory(why);
  if (fromWhy) return fromWhy;

  const a = normalize(current);
  const b = normalize(proposed);
  const reason = String(why || "");

  if (/\.\./.test(a) && !/\.\./.test(b)) {
    if (/…|\.\.\./.test(b)) {
      return {
        id: "doubled-period-as-ellipsis",
        label: "Doubled period instead of ellipsis",
      };
    }
    return { id: "doubled-period", label: "Doubled period" };
  }

  if (isMissingSpaceAfterEllipsis(a, b)) {
    return { id: "missing-space-after-ellipsis", label: "Missing space after ellipsis" };
  }

  if (isDialogueTagCommaFix(a, b)) {
    return { id: "dialogue-tag-comma", label: "Dialogue tag needs a comma" };
  }

  if (isDialogueTagCaseFix(a, b)) {
    return { id: "dialogue-tag-capitalized", label: "Dialogue tag capitalized" };
  }

  if (isDirectAddressComma(a, b)) {
    return { id: "missing-comma-direct-address", label: "Missing comma after direct address" };
  }

  if (isAmericanSpelling(a, b, reason)) {
    return { id: "american-spelling", label: "American spelling" };
  }

  if (isSpellOutSmallNumber(a, b)) {
    return {
      id: "spell-out-small-numbers",
      label: "Spell out numbers one through ten in prose",
    };
  }

  const span = changedSpan(a, b);
  if (span.from && span.to && span.from !== span.to) {
    if (span.from.toLowerCase() === span.to.toLowerCase()) {
      return {
        id: `case:${slug(span.from)}-to-${slug(span.to)}`,
        label: `Capitalization: ${span.from} → ${span.to}`,
      };
    }
    return {
      id: `replace:${slug(span.from)}-to-${slug(span.to)}`,
      label: `${span.from} → ${span.to}`,
    };
  }

  const fallback = reason.trim() || "Other";
  return { id: `why:${slug(fallback)}`, label: fallback };
}

export function withCategory(item) {
  if (!item || typeof item !== "object") return item;
  const inferred = inferCategory(item.current, item.proposed, item.why);
  return {
    ...item,
    category: inferred.id,
    categoryLabel: inferred.label,
  };
}
