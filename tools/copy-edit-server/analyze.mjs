/**
 * Copy-edit analysis: catalog style rules plus an optional model pass.
 */

const CATALOG_WORDS = new Set(
  [
    "halfstration",
    "halfstrated",
    "nutmeat",
    "nutpain",
    "ballpain",
    "ballache",
    "ballsack",
    "ballsac",
    "testeria",
    "testerical",
    "prejaculate",
    "prejaculating",
    "prejaculation",
    "hoorah",
    "nutcords",
    "ballcords",
    "overeasy",
  ].map((w) => w.toLowerCase()),
);

const STYLE_RULES = [
  {
    re: /\bstepsister\b/gi,
    replace: (m) => (m[0] === "S" ? "Step-sister" : "step-sister"),
    why: "Prefer hyphenated step-sister.",
  },
  {
    re: /\bstep sister\b/gi,
    replace: (m) => (m[0] === "S" ? "Step-sister" : "step-sister"),
    why: "Prefer hyphenated step-sister.",
  },
  {
    re: /\bstepsisters\b/gi,
    replace: (m) => (m[0] === "S" ? "Step-sisters" : "step-sisters"),
    why: "Prefer hyphenated step-sister.",
  },
  {
    re: /\bok\b/g,
    replace: () => "okay",
    why: "Prefer okay over ok.",
  },
  {
    re: /\bOk\b/g,
    replace: () => "Okay",
    why: "Prefer okay over ok.",
  },
  {
    re: /\bOK\b/g,
    replace: () => "Okay",
    why: "Prefer okay over ok.",
  },
  {
    re: /\bliquefy\b/gi,
    replace: (m) => (m[0] === "L" ? "Liquify" : "liquify"),
    why: "Prefer liquify over liquefy.",
  },
  {
    re: /\bliquefied\b/gi,
    replace: (m) => (m[0] === "L" ? "Liquified" : "liquified"),
    why: "Prefer liquify over liquefy.",
  },
  {
    re: /\bOver Easy\b/g,
    replace: () => "OverEasy",
    why: "OverEasy is one closed compound in running text.",
  },
  {
    re: /\bover easy\b/g,
    replace: () => "OverEasy",
    why: "OverEasy is one closed compound in running text.",
  },
  {
    re: /\bovereasy\b/g,
    replace: () => "OverEasy",
    why: "OverEasy is one closed compound in running text.",
  },
];

const NUMBER_WORDS = {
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

function stripMarkup(markdown) {
  return String(markdown || "")
    .replace(/<[^>]+>/g, "")
    .replace(/\[\[scene:[^\]]+\]\]/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1");
}

function sentenceAround(text, index, length) {
  const hitEnd = index + length;
  let start = Math.max(0, index - 120);
  let end = Math.min(text.length, hitEnd + 120);
  const paragraphStart = text.lastIndexOf("\n", Math.max(0, index - 1)) + 1;
  const paragraphBreak = text.indexOf("\n", hitEnd);
  const paragraphEnd = paragraphBreak === -1 ? text.length : paragraphBreak;
  start = Math.max(paragraphStart, start);
  end = Math.min(paragraphEnd, end);

  const prevBreak = Math.max(
    text.lastIndexOf(". ", index - 1),
    text.lastIndexOf("! ", index - 1),
    text.lastIndexOf("? ", index - 1),
    text.lastIndexOf("\n", index - 1),
  );
  if (prevBreak >= paragraphStart) start = Math.min(start, prevBreak + 1);
  const nextStops = [".", "!", "?"]
    .map((mark) => text.indexOf(mark, hitEnd))
    .filter((pos) => pos !== -1 && pos < paragraphEnd);
  if (nextStops.length) end = Math.max(end, Math.min(paragraphEnd, Math.min(...nextStops) + 1));

  const snippet = text.slice(start, end).trim();
  return snippet || text.slice(Math.max(0, index - 80), Math.min(text.length, hitEnd + 80)).trim();
}

function pushUnique(out, seen, current, proposed, why) {
  if (!current || !proposed || current === proposed) return;
  const key = `${current}\n${proposed}`;
  if (seen.has(key)) return;
  seen.add(key);
  out.push({ current, proposed, why });
}

export function localAnalyze(markdown) {
  const text = stripMarkup(markdown);
  const out = [];
  const seen = new Set();

  const doubled = /\b([A-Za-z']+)\s+\1\b/g;
  const doubledOk = new Set(["the", "a", "an", "of", "to", "and", "in", "on", "at", "for", "with", "that", "this", "is", "was", "be"]);
  let m;
  while ((m = doubled.exec(text))) {
    const word = m[1];
    if (!doubledOk.has(word.toLowerCase())) continue;
    const around = sentenceAround(text, m.index, m[0].length);
    const currentUnique = around.includes(m[0]) ? around : m[0];
    pushUnique(out, seen, currentUnique, currentUnique.replace(m[0], word), "Doubled word.");
  }

  for (const rule of STYLE_RULES) {
    rule.re.lastIndex = 0;
    while ((m = rule.re.exec(text))) {
      const current = m[0];
      const proposed = rule.replace(m);
      const around = sentenceAround(text, m.index, current.length);
      const currentUnique = around.includes(current) ? around : current;
      const proposedUnique = currentUnique.replace(current, proposed);
      pushUnique(out, seen, currentUnique, proposedUnique, rule.why);
    }
  }

  const numberRe = /(^|[^\w$])([1-9]|10)(?=\s+[A-Za-z])/g;
  while ((m = numberRe.exec(text))) {
    const digit = m[2];
    const word = NUMBER_WORDS[digit];
    if (!word) continue;
    const before = text.slice(Math.max(0, m.index - 12), m.index + m[1].length);
    if (/\b(chapter|part|age|aged)\s*$/i.test(before)) continue;
    const current = digit;
    const around = sentenceAround(text, m.index + m[1].length, digit.length);
    if (!around.includes(current)) continue;
    pushUnique(
      out,
      seen,
      around,
      around.replace(new RegExp(`\\b${digit}\\b`), word),
      "Spell out numbers one through ten in prose.",
    );
  }

  return out;
}

function modelConfig() {
  if (process.env.XAI_API_KEY) {
    return {
      name: "xai",
      key: process.env.XAI_API_KEY,
      url: (process.env.XAI_BASE_URL || "https://api.x.ai/v1").replace(/\/$/, "") + "/chat/completions",
      model: process.env.COPY_EDIT_MODEL || process.env.XAI_MODEL || "grok-4",
    };
  }
  if (process.env.OPENAI_API_KEY) {
    return {
      name: "openai",
      key: process.env.OPENAI_API_KEY,
      url: (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "") + "/chat/completions",
      model: process.env.COPY_EDIT_MODEL || process.env.OPENAI_MODEL || "gpt-4o",
    };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return {
      name: "anthropic",
      key: process.env.ANTHROPIC_API_KEY,
      url: "https://api.anthropic.com/v1/messages",
      model: process.env.COPY_EDIT_MODEL || "claude-sonnet-4-5",
    };
  }
  return null;
}

export function availableModel() {
  return modelConfig();
}

const SYSTEM_PROMPT = `You are a meticulous copy editor for catalog fiction. Find objective typos, misspellings, missing words, wrong words, and clear grammatical mistakes.

Rules:
- ONLY flag text that is objectively wrong or a catalog style preference. Do NOT rewrite for taste, voice, or stylistic "improvement."
- Catalog vocabulary is valid — never flag: halfstration (halfstrated), nutmeat, nutpain, ballpain, ballache, ballsack, testeria, testerical, prejaculate (prejaculating), star them/you/him (casting), drinks get drank, hoorah.
- Style preferences to flag: OverEasy (not Over Easy); step-sister; okay not ok; liquify not liquefy; Church when referring to the cult; Goddess when referring to the cult deity; lowercase mom mid-sentence; spell out numbers one through ten in prose (digits OK for ages, dates, times, measurements). Flag mixed digit/word numbers such as 25.six; use a consistent numeral (25.6) or spell the whole number out.
- Hyphenation: leave ordinary open compounds and phrasal verbs as written when both forms are readable. Do NOT add hyphens just because a dictionary lists a compounded form. Valid as written: dry heave, dry heaved, riled up, full on, stock still. Flag hyphenation only for listed preferences such as step-sister, or when the open form would be misread.
- Do NOT flag curly vs straight quotes, or invisible italic/bold formatting.
- Do NOT flag spaces after ellipses. "word…Next" and "word… Next" are both correct; do not add or remove a space after "…" or "...".
- "current" must be copied verbatim from the readable prose and must be the ENTIRE sentence the typo occurs in, nothing more and nothing less. If a typo spans multiple sentences, include that entire span.
- "proposed" replaces exactly that span, keeping the same surrounding context.
- Skip [[scene:id]] tags.
- If there are no issues, return an empty errors array.

Respond with JSON only: { "errors": [ { "current": "...", "proposed": "...", "why": "short reason" } ] }`;

function splitChapters(markdown) {
  const md = stripMarkup(markdown).replace(/\r\n/g, "\n");
  const chunks = md.split(/(?=^#{1,6}\s+)/m).filter((c) => c.trim().length);
  return chunks.map((chunk, index) => {
    const lines = chunk.trimEnd().split("\n");
    const first = lines[0] ?? "";
    const hm = first.match(/^(#{1,6})\s+(.+)$/);
    return {
      index,
      title: hm ? hm[2].trim() : "Full story",
      body: (hm ? lines.slice(1).join("\n") : chunk).trim(),
    };
  });
}

async function callOpenAiCompat(cfg, chapterTitle, chapterBody) {
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: cfg.model,
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Chapter title: ${chapterTitle}\n\n---\n\n${chapterBody}` },
      ],
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`${cfg.name} HTTP ${res.status}: ${t.slice(0, 400)}`);
  }
  const data = await res.json();
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) throw new Error("Empty model response");
  return JSON.parse(raw);
}

async function callAnthropic(cfg, chapterTitle, chapterBody) {
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      "x-api-key": cfg.key,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: cfg.model,
      max_tokens: 4000,
      temperature: 0.1,
      system: SYSTEM_PROMPT,
      messages: [
        { role: "user", content: `Chapter title: ${chapterTitle}\n\n---\n\n${chapterBody}` },
      ],
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`anthropic HTTP ${res.status}: ${t.slice(0, 400)}`);
  }
  const data = await res.json();
  const raw = data.content?.map((c) => c.text || "").join("") || "";
  const jsonStart = raw.indexOf("{");
  const jsonEnd = raw.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1) throw new Error("Model returned non-JSON");
  return JSON.parse(raw.slice(jsonStart, jsonEnd + 1));
}

function cleanModelErrors(parsed) {
  const rows = Array.isArray(parsed?.errors)
    ? parsed.errors
    : Array.isArray(parsed?.issues)
      ? parsed.issues
      : [];
  return rows
    .map((row) => ({
      current: String(row.current ?? row.before ?? "").trim(),
      proposed: String(row.proposed ?? row.after ?? "").trim(),
      why: String(row.why ?? row.reason ?? "").trim(),
    }))
    .filter((row) => row.current && row.proposed && row.current !== row.proposed)
    .filter((row) => {
      const word = row.current.toLowerCase().replace(/[^a-z]/g, "");
      return !CATALOG_WORDS.has(word);
    });
}

export async function modelAnalyze(markdown) {
  const cfg = modelConfig();
  if (!cfg) {
    return { usedModel: false, model: null, errors: [] };
  }
  const chapters = splitChapters(markdown);
  const errors = [];
  for (const chapter of chapters) {
    if (!chapter.body.trim()) continue;
    const parsed =
      cfg.name === "anthropic"
        ? await callAnthropic(cfg, chapter.title, chapter.body)
        : await callOpenAiCompat(cfg, chapter.title, chapter.body);
    errors.push(...cleanModelErrors(parsed));
  }
  return { usedModel: true, model: `${cfg.name}:${cfg.model}`, errors };
}

export async function analyzeStory(markdown) {
  const local = localAnalyze(markdown);
  let model = { usedModel: false, model: null, errors: [] };
  let modelError = null;
  try {
    model = await modelAnalyze(markdown);
  } catch (e) {
    modelError = String(e.message || e);
  }
  const seen = new Set();
  const errors = [];
  for (const row of [...model.errors, ...local]) {
    const key = `${row.current}\n${row.proposed}`;
    if (seen.has(key)) continue;
    seen.add(key);
    errors.push(row);
  }
  return {
    errors,
    usedModel: model.usedModel,
    model: model.model,
    modelError,
    localCount: local.length,
    modelCount: model.errors.length,
  };
}
