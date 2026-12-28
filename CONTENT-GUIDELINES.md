# Content guidelines for Preun data

When adding or editing character bios, use `data/characters.js`. For story summaries and metadata, use `data/stories.js`. Follow these rules so the site stays spoiler-light.

---

## Character bios

- **Keep it short.** A sentence or two is enough.
- **Stick to who they are, not what happens to them.** Describe:
  - **Physical:** build, hair, style, notable traits (e.g. “Buxom blonde,” “Tall, skinny, green eyes”).
  - **Personality / role:** job, vibe, relationship to others (e.g. “Therapist. Highly competent and devoted to her clients,” “Jenny’s long-term client”).
- **Do not include:**
  - Plot outcomes (e.g. who gets castrated, who wins a fight, who dumps whom).
  - Specific acts they perform in stories (e.g. “pops his balls,” “garrotes his nut,” “stomps with a heel”).
  - Spoilers about story endings or twists.
- **Vague is fine.** “Ends up on the wrong end of Vivian’s attention” is fine; “left crumpled by Vivian’s headlock and repeated punches to the ballsack” is too specific.

---

## Story summaries

- **Describe only the setup / premise.** The first act, the hook, the “what’s the situation?”—not the resolution.
- **Do not include:**
  - Outcomes (castration, who wins, who dies, relationship endings).
  - Specific violent or sexual acts (popping, crushing, garroting, etc.).
  - Twist reveals (e.g. “She wasn’t roleplaying,” “He never had a chance”).
- **Examples of good vs bad:**
  - ✅ “Emma picks Simon up at a bar and takes him home. She ties him to her bed. She has a fantasy she wants him to play along with.”
  - ❌ “…and asks him to beg her to castrate him while she sucks him off—just a fantasy, she says. She wasn’t roleplaying.”
  - ✅ “Jenny offers to marry Sanjay if he passes a test. He has to last an hour without cumming while she uses some of Cathy’s inventions.”
  - ❌ “…and a cocksleeve that castrates him if he fails. He never had a chance.”

---

## Story `state`, `releaseDate`, and `chaptersToPublish`

- **`state`** (number): `1` = coming soon (blue “Coming soon!” badge; not readable unless it has a preview), `2` = released (normal catalog entry), `3` = in progress (readable; amber “In progress!” badge — use for stories publishing chapter-by-chapter). Omit or use `2` for fully published stories.
- **`releaseDate`**: ISO date string (e.g. `"2020-01-01"`) used as the story’s last-updated date when it has no published `chapterReleases`. The catalog's Newest releases section lists the most recently updated stories, using the latest published chapter date when `chapterReleases` is set. Each story also appears in its own section in `CATALOG_SECTIONS` (`script.js`), in Commissions, or in Short and non-canon stories. Released stories whose `releaseDate` falls within the last three months also get a green “New story!” badge. Stories without a date sort after dated ones, then by title.
- **`order`**: number that sets a story’s position inside its catalog section, lowest first. Values are assigned newest to oldest, with undated stories last in alphabetical order. The Melody and Red Dragon sections use custom sequences. Newest releases always follows release dates.
- **`chaptersToPublish`** (number, optional): When set, the reader only shows the first N **main** chapters from the synced markdown, plus the prose and subchapters under them. A main chapter is a `#` or `###` heading. A `##` heading is a subchapter once a main chapter has opened (a doc made only of `##` headings treats those as main). Later main chapters stay in the Drive doc / `assets/stories/<id>.md` but are not shown on the site. Omit to publish the full story.
- **`chapterReleases`** (array, optional): Per-main-chapter release schedule for serial stories. Each entry: `{ chapter: <1-based main chapter>, title: "<sidebar heading>", releaseDate: "YYYY-MM-DD" }`. Dates display on main chapters in the reader sidebar and story flyout (e.g. “August 28, 2026”). Subchapters are listed under their main chapter, indented and smaller, with no date. `#story/<id>/read/<n>` still counts every sidebar row, including subchapters.

---

## Cover images

When creating or commissioning a new cover image (e.g. for a new story):

- **No text.** There must be absolutely zero text anywhere on the cover—no title, no author name, no taglines. The cover is a picture only.
- **Subject: one woman.** The cover is a photo (or photo-style image) of a single pretty woman. No men, no multiple figures, no props or scenery as the focus.
- **Match the story’s woman.** The woman on the cover must match the **physical description** of whichever female character appears most often in the story (or is the clear “lead” woman). Use that character’s bio and the story text: hair color and style, build, age range, skin tone, distinctive traits (e.g. “black hair with a streak of cyan,” “buxom blonde,” “raven-haired Asian”). The cover should look like _that_ character.
- **Match the story’s setting and tone.** Setting, outfit, and vibe should fit the story—e.g. nurse/clinical for a clinic story, domme/lingerie for a dungeon story, casual for a bar or campus story. No generic stock look; the image should feel like a still from that story’s world.

**Summary:** A text-free picture of one woman who looks like the story’s main female character, in an outfit and setting that fit the story.

---

## Reference when editing

When you add new stories or characters, create cover images, or revise existing bios/summaries, read this file (e.g. `@CONTENT-GUIDELINES.md`) and apply these rules so the catalog stays consistent and spoiler-free.
