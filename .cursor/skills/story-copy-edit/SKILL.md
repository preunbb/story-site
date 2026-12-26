---
name: story-copy-edit
description: >-
  Spellcheck and grammar-check catalog fiction without "correcting" intentional
  vocabulary or rewriting voice. Use when the user asks for a copy edit, typo
  pass, proofread, spellcheck, or grammar check on story prose.
---

# Story copy-edit

Apply project vocabulary and style rules from `.cursor/rules/copy-edit-spellchecker.mdc` (always in effect). This skill adds **workflow** and **output format** for a careful pass.

## What to fix

- Objective typos, doubled words, wrong apostrophes
- Subject–verb agreement, tense slips, missing words
- Style preferences in the rule (okay, liquify, Church, Goddess, step-sister, numbers ≤ 10, etc.)

## Excerpts

- For any typo, show the **entire sentence** the typo occurs in, nothing more and nothing less.
- If a typo spans multiple sentences, include that entire span of sentences.

## What not to "fix"

- Catalog lexicon: halfstration, nutmeat, nutpain, ballpain, ballache, ballsack, testeria, testerical, prejaculate, *star* (casting), *drinks get drank*, hoorah
- Optional hyphenation of readable open compounds and phrasal verbs (*dry heave*, *riled up*, *full on*, *stock still*)
- Author voice, rhythm, or deliberate colloquialism
- Structural or plot issues → use `story-structural-review` instead
- Curly quotes facing the wrong way; flat quotes that “should” be curly
- Misplaced / invisible italic or bold runs readers can’t see in normal reading
- Spaces after ellipses — with or without a space is correct
- Action beats after dialogue — *smiled*, *laughed*, *giggled*, *chuckled*, *grinned*, *smirked*, *frowned*, and similar actions are beats, not dialogue tags. If the quote already ends with `.`, `?`, or `!` and the beat is a new capitalized sentence, leave it.
- Errors the user already fixed, including any suggestion that would revert the accepted wording
- Errors the user already ignored, including the same issue after that sentence was rewritten

## Where prose lives

| Task | Edit here | Read here |
|------|-----------|-----------|
| Published catalog story | Google Doc (via `dist/drive_doc_ids.json` + Google Workspace MCP) | `assets/stories/<id>.md` read-only |
| Local draft | File author specifies | Same |

**Never edit `assets/stories/*.md` for published stories** — sync overwrites it.

## Workflow

1. **Identify story** — `data/stories.js` id/title, or path user gave.
2. **Load text** — synced markdown or Drive doc.
3. **Load resolved items** — read that story’s implemented and ignored entries in `local/copy-edit/state.json`. Skip those errors, skip similar rewrites of them, and never propose a revert of a fix.
4. **First pass — mechanical** — typos, doubled words, punctuation.
5. **Second pass — grammar** — agreement, tense, parallel structure.
6. **Third pass — style rule** — apply preferences from copy-edit-spellchecker rule only.
7. **Deliver report** — use format below.
8. **Apply fixes** — only if user asked to implement; Drive doc via MCP, never synced `.md` for published tales.
9. **Clean pass** — if the check found no remaining errors or style issues to queue, and the story has no open items, mark it completely edited as of the calendar date of the user's request: `POST http://127.0.0.1:8742/api/clean` body `{ "storyId": 59, "asOf": "2026-12-24" }`. Do not mark a story clean if any open items remain.

## Severity

- **Error** — wrong word, typo, clear grammar mistake
- **Style** — preference mismatch (okay vs ok, Church capitalization)
- **Query** — might be intentional catalog term or voice; ask or leave alone

## Report format

```markdown
# Copy-edit: [Story title]

**Scope:** [full / chapters / section]
**Fixes applied:** [yes / no — report only]

## Errors
| Location | Original | Suggested | Note |
|----------|----------|-----------|------|

## Style
| Location | Original | Suggested | Rule |
|----------|----------|-----------|------|

## Queries (left unchanged)
| Location | Text | Reason |
|----------|------|--------|

## Summary
[N counts: errors, style, queries]
```

When applying fixes in Drive, batch related edits; do not rephrase beyond what is needed to fix the issue.

## Tools

- Local UI (localhost only): `npm run copy-edit-server`, then open `http://localhost:8080/copy-edit.html`. The page shows every story at once; there is no current-story selection.
- Populate a story with `POST http://127.0.0.1:8742/api/errors` body `{ "storyId": 59, "errors": [{ "current", "proposed", "why", "category"? }] }`. `storyId` is required. Category is optional; the server infers a granular tag from the correction.
- After a check that finds nothing left to queue, mark the story completely edited with `POST http://127.0.0.1:8742/api/clean` body `{ "storyId": 59, "asOf": "YYYY-MM-DD" }` using the date the user asked for the check. The copy-edit page shows that date on the story.
- `current` / `proposed` must be the **entire sentence** the typo occurs in, nothing more and nothing less. If a typo spans multiple sentences, include that entire span. The server expands snippets to those sentence bounds against the live Doc.
- Ignored fingerprints live in gitignored `local/copy-edit/state.json` and must never be re-added
- Implemented items in that same file are settled: do not re-flag them and do not suggest reverting them
- Sync after Drive edits: `npm run sync` or `scripts/sync-stories.mjs`
