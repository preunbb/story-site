#!/usr/bin/env node
/*
 * Renders a single story to an EPUB (EPUB 3, with EPUB 2 NCX fallback for
 * Kindle / KDP). Mirrors the structure and back-matter of the PDF generator
 * (TOC up front, one chapter per "page", "Until next time" closing page),
 * but produces ebook-native output suitable for KDP / Kindle Direct
 * Publishing's reflowable ebook pipeline:
 *
 *   - One XHTML file per chapter so e-readers get clean chapter navigation.
 *   - EPUB 3 nav doc + EPUB 2 toc.ncx (Kindle still consults the NCX).
 *   - Cover image embedded with cover-image properties. The cover is the
 *     catalog art with the title and "Preun BB" burned into the margins.
 *     The same image is written as a plain JPEG at dist/covers/<slug>.jpg.
 *   - No background colors / fixed sizes so the user's dark/light/font
 *     preferences continue to work on-device.
 *
 * For combining multiple stories, see scripts/render-anthology-epub.mjs.
 *
 * Usage:
 *   node scripts/render-story-epub.mjs [storyId] [--out=path.epub]
 *                                       [--title="..."] [--no-cover]
 *                                       [--no-images] [--no-password]
 *                                       [--cover=path/to/cover.jpg]
 *                                       [--markdown=path.md]
 *                                       [--scenes=path.json]
 *
 *   --title=    Override the story's display title (used everywhere the title
 *               appears: dc:title metadata, title page, contents, NCX, and the
 *               default output filename slug).
 *   --no-cover  Build the EPUB without a cover page or cover image. The default
 *               cover includes the title and author byline.
 *   --no-images Strip inline `[[scene:…]]` scene illustrations from the story.
 *               By default scene tags are resolved against story.scenes and the
 *               matching image is embedded inline (with caption). Use this flag
 *               to produce a clean text-only EPUB suitable for distribution
 *               channels that don't want or can't display the illustrations.
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { loadEnvLocal } from "./lib/load-env-local.mjs";
import {
  loadStories,
  findStory,
  readStoryMarkdownForExport,
  storyForExport,
  repoRoot,
  slugify,
  escapeHtml,
  splitMarkdownByChapter,
  END_PAGE,
  DEFAULT_OUT_DIR,
  ANDREA_LUCAS_COMPLETE_STORY_ID,
  BEREAVEMENT_COUNSELING_STORY_ID,
} from "./lib/story-render.mjs";
import {
  AUTHOR,
  CONTAINER_XML,
  buildAboutPage,
  buildChapterPage,
  buildCoverPage,
  chapterPlainTitle,
  buildStylesheet,
  collectReferencedSceneImages,
  coverFromAbsolutePath,
  deterministicUuid,
  titledCoverForStory,
  nowIsoSecond,
  xhtmlPage,
} from "./lib/epub-shared.mjs";
import { buildZip } from "./lib/zip.mjs";
import { expandOptionalContentMarkdown } from "./lib/optional-content.mjs";

function parseArgs(argv) {
  const out = {
    id: 1,
    output: null,
    title: null,
    noCover: false,
    noImages: false,
    noPassword: false,
    cover: null,
    markdown: null,
    scenes: null,
  };
  for (const arg of argv) {
    if (arg.startsWith("--out=")) {
      out.output = arg.slice("--out=".length);
    } else if (arg.startsWith("--title=")) {
      out.title = arg.slice("--title=".length);
    } else if (arg.startsWith("--cover=")) {
      out.cover = arg.slice("--cover=".length);
    } else if (arg.startsWith("--markdown=")) {
      out.markdown = arg.slice("--markdown=".length);
    } else if (arg.startsWith("--scenes=")) {
      out.scenes = arg.slice("--scenes=".length);
    } else if (arg === "--no-cover") {
      out.noCover = true;
    } else if (arg === "--no-images" || arg === "--text-only") {
      out.noImages = true;
    } else if (arg === "--no-password") {
      out.noPassword = true;
    } else if (/^\d+$/.test(arg)) {
      out.id = Number(arg);
    } else if (!arg.startsWith("--")) {
      const n = Number(arg);
      if (!Number.isNaN(n)) out.id = n;
    }
  }
  return out;
}

/* ---------- Content pages ---------- */

function readerPasswordForStory(story) {
  const id = Number(story.id);
  if (id === ANDREA_LUCAS_COMPLETE_STORY_ID) {
    const password = process.env.ANDREA_LUCAS_READER_PASSWORD?.trim();
    if (!password) {
      console.error(
        "ANDREA_LUCAS_READER_PASSWORD is not set. Add it to .env.local.",
      );
      process.exit(1);
    }
    return password;
  }
  if (id === BEREAVEMENT_COUNSELING_STORY_ID) {
    const password = process.env.BEREAVEMENT_READER_PASSWORD?.trim();
    if (!password) {
      console.error(
        "BEREAVEMENT_READER_PASSWORD is not set. Add it to .env.local.",
      );
      process.exit(1);
    }
    return password;
  }
  return null;
}

function buildTitlePage(story, readerPassword) {
  const title = escapeHtml(story.title);
  const author = escapeHtml(AUTHOR);
  const password = readerPassword
    ? `    <p class="title-password">Online reader password: ${escapeHtml(readerPassword)}</p>\n`
    : "";
  return xhtmlPage({
    title: story.title,
    bodyClass: "titlepage",
    body:
      `  <section epub:type="titlepage" class="titlepage">\n` +
      `    <h1 class="title-main">${title}</h1>\n` +
      `    <p class="title-byline">${author}</p>\n` +
      password +
      `  </section>`,
  });
}

function buildNavPage({ story, chapters, hasCover }) {
  const title = escapeHtml(story.title);
  const items = chapters
    .map((ch, i) => {
      const num = i + 1;
      const href = chapterFilename(ch);
      const label = chapterPlainTitle(ch.title, story.title);
      return `      <li><a href="${href}"><span class="toc-num">${num}.</span> <span class="toc-name">${escapeHtml(
        label,
      )}</span></a></li>`;
    })
    .join("\n");

  // The EPUB navigation document. By marking it `epub:type="toc"` AND
  // including it in the spine we get a single source of truth that's both
  // the machine-readable nav AND a visible Contents page when the reader
  // pages forward through the book.
  const titleHref = "titlepage.xhtml";
  const coverHref = hasCover ? "cover.xhtml" : null;

  const landmarks = [
    coverHref
      ? `      <li><a epub:type="cover" href="${coverHref}">Cover</a></li>`
      : null,
    `      <li><a epub:type="titlepage" href="${titleHref}">Title page</a></li>`,
    `      <li><a epub:type="toc" href="nav.xhtml">Table of contents</a></li>`,
    chapters.length
      ? `      <li><a epub:type="bodymatter" href="${chapterFilename(chapters[0])}">Begin reading</a></li>`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  const body =
    `  <section class="contents-page">\n` +
    `    <p class="toc-eyebrow">Contents</p>\n` +
    `    <h1 class="toc-title">${title}</h1>\n` +
    `    <hr class="toc-flourish" />\n` +
    `    <nav epub:type="toc" id="toc">\n` +
    `      <h2 class="toc-h2">Table of Contents</h2>\n` +
    `      <ol class="toc-list">\n${items}\n      </ol>\n` +
    `    </nav>\n` +
    `    <nav epub:type="landmarks" id="landmarks" class="hidden">\n` +
    `      <h2>Guide</h2>\n` +
    `      <ol>\n${landmarks}\n      </ol>\n` +
    `    </nav>\n` +
    `  </section>`;

  return xhtmlPage({
    title: "Contents",
    bodyClass: "nav",
    body,
  });
}

/* ---------- Manifest / OPF / NCX ---------- */

function chapterFilename(chapter) {
  const num = String(chapter.index + 1).padStart(2, "0");
  return `chapter-${num}.xhtml`;
}

function buildOpf({ story, chapters, cover, sceneImages, modified }) {
  const uuid = deterministicUuid(`story-${story.id}`);
  const title = escapeHtml(story.title);
  const summary = story.summary ? escapeHtml(story.summary) : "";

  const manifestItems = [];
  const spineItems = [];

  manifestItems.push(
    `    <item id="nav" href="text/nav.xhtml" media-type="application/xhtml+xml" properties="nav" />`,
  );
  manifestItems.push(
    `    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml" />`,
  );
  manifestItems.push(
    `    <item id="css" href="styles.css" media-type="text/css" />`,
  );

  if (cover) {
    manifestItems.push(
      `    <item id="cover-image" href="${escapeHtml(cover.name)}" media-type="${escapeHtml(cover.mime)}" properties="cover-image" />`,
    );
    manifestItems.push(
      `    <item id="cover-page" href="text/cover.xhtml" media-type="application/xhtml+xml" />`,
    );
    spineItems.push(`    <itemref idref="cover-page" linear="yes" />`);
  }

  manifestItems.push(
    `    <item id="titlepage" href="text/titlepage.xhtml" media-type="application/xhtml+xml" />`,
  );
  spineItems.push(`    <itemref idref="titlepage" linear="yes" />`);
  spineItems.push(`    <itemref idref="nav" linear="yes" />`);

  for (const ch of chapters) {
    const id = `ch${String(ch.index + 1).padStart(2, "0")}`;
    manifestItems.push(
      `    <item id="${id}" href="text/${chapterFilename(ch)}" media-type="application/xhtml+xml" />`,
    );
    spineItems.push(`    <itemref idref="${id}" linear="yes" />`);
  }

  // Inline scene illustrations are manifest-only — they're never their own
  // spine page; they're embedded via <img> from chapter XHTML.
  for (const img of sceneImages) {
    manifestItems.push(
      `    <item id="${escapeHtml(img.manifestId)}" href="${escapeHtml(img.internalPath)}" media-type="${escapeHtml(img.mime)}" />`,
    );
  }

  manifestItems.push(
    `    <item id="about" href="text/about.xhtml" media-type="application/xhtml+xml" />`,
  );
  spineItems.push(`    <itemref idref="about" linear="yes" />`);

  return `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="en">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf">
    <dc:identifier id="bookid">urn:uuid:${uuid}</dc:identifier>
    <dc:title>${title}</dc:title>
    <dc:language>en</dc:language>
    <dc:creator id="creator">${escapeHtml(AUTHOR)}</dc:creator>
    <meta refines="#creator" property="role" scheme="marc:relators">aut</meta>
    <meta refines="#creator" property="file-as">${escapeHtml(AUTHOR)}</meta>
    ${summary ? `<dc:description>${summary}</dc:description>` : ""}
    <meta property="dcterms:modified">${modified}</meta>${
    cover ? `\n    <meta name="cover" content="cover-image" />` : ""
  }
  </metadata>
  <manifest>
${manifestItems.join("\n")}
  </manifest>
  <spine toc="ncx">
${spineItems.join("\n")}
  </spine>
</package>
`;
}

function buildNcx({ story, chapters, cover }) {
  const uuid = deterministicUuid(`story-${story.id}`);
  const title = escapeHtml(story.title);

  const navPoints = [];
  let order = 1;

  if (cover) {
    navPoints.push(
      `    <navPoint id="navp-cover" playOrder="${order++}">\n` +
        `      <navLabel><text>Cover</text></navLabel>\n` +
        `      <content src="text/cover.xhtml" />\n` +
        `    </navPoint>`,
    );
  }
  navPoints.push(
    `    <navPoint id="navp-title" playOrder="${order++}">\n` +
      `      <navLabel><text>Title page</text></navLabel>\n` +
      `      <content src="text/titlepage.xhtml" />\n` +
      `    </navPoint>`,
  );
  navPoints.push(
    `    <navPoint id="navp-toc" playOrder="${order++}">\n` +
      `      <navLabel><text>Contents</text></navLabel>\n` +
      `      <content src="text/nav.xhtml" />\n` +
      `    </navPoint>`,
  );
  for (const ch of chapters) {
    const label = chapterPlainTitle(ch.title, story.title);
    navPoints.push(
      `    <navPoint id="navp-ch${ch.index + 1}" playOrder="${order++}">\n` +
        `      <navLabel><text>${escapeHtml(label)}</text></navLabel>\n` +
        `      <content src="text/${chapterFilename(ch)}" />\n` +
        `    </navPoint>`,
    );
  }
  navPoints.push(
    `    <navPoint id="navp-about" playOrder="${order++}">\n` +
      `      <navLabel><text>${escapeHtml(END_PAGE.title)}</text></navLabel>\n` +
      `      <content src="text/about.xhtml" />\n` +
      `    </navPoint>`,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="en">
  <head>
    <meta name="dtb:uid" content="urn:uuid:${uuid}" />
    <meta name="dtb:depth" content="1" />
    <meta name="dtb:totalPageCount" content="0" />
    <meta name="dtb:maxPageNumber" content="0" />
  </head>
  <docTitle><text>${title}</text></docTitle>
  <docAuthor><text>${escapeHtml(AUTHOR)}</text></docAuthor>
  <navMap>
${navPoints.join("\n")}
  </navMap>
</ncx>
`;
}

/* ---------- main ---------- */

function main() {
  loadEnvLocal(repoRoot);
  const args = parseArgs(process.argv.slice(2));
  const stories = loadStories();
  const baseStory = findStory(stories, args.id);
  if (!baseStory) {
    console.error(`No story with id ${args.id} in data/stories.js`);
    process.exit(1);
  }

  const story = storyForExport(baseStory, stories, {
    titleOverride: args.title,
  });
  if (args.scenes) {
    const scenesPath = resolve(repoRoot, args.scenes);
    const extra = JSON.parse(readFileSync(scenesPath, "utf8"));
    if (!Array.isArray(extra)) {
      console.error(`--scenes file must be a JSON array: ${scenesPath}`);
      process.exit(1);
    }
    story.scenes = extra;
  }

  let markdown;
  try {
    markdown = args.markdown
      ? readFileSync(resolve(repoRoot, args.markdown), "utf8")
      : readStoryMarkdownForExport(story.id);
  } catch (e) {
    console.error(`Could not read story ${story.id} markdown: ${e.message}`);
    if (story.id === ANDREA_LUCAS_COMPLETE_STORY_ID) {
      console.error("Run `npm run sync:andrea-complete` first.");
    } else if (story.id === BEREAVEMENT_COUNSELING_STORY_ID) {
      console.error("Run `npm run sync:bereavement` first.");
    } else {
      console.error(`Run \`npm run sync -- --only=${story.id}\` first.`);
    }
    process.exit(1);
  }

  markdown = expandOptionalContentMarkdown(markdown);

  const readerPassword = args.noPassword ? null : readerPasswordForStory(story);

  const chapters = splitMarkdownByChapter(markdown);
  if (!chapters.length) {
    console.error(`Story ${story.id} has no content.`);
    process.exit(1);
  }
  let cover = null;
  if (!args.noCover) {
    try {
      if (args.cover) {
        const abs = resolve(repoRoot, args.cover);
        cover = coverFromAbsolutePath(abs);
        if (!cover) {
          console.error(`Cover image not found or unsupported: ${abs}`);
          process.exit(1);
        }
      } else {
        cover = titledCoverForStory(story);
      }
    } catch (e) {
      console.error(`Could not build the cover: ${e.message}`);
      process.exit(1);
    }
  }
  const modified = nowIsoSecond();

  // Decide what to do with [[scene:…]] tags. In "embed" mode we collect the
  // referenced images now, then thread the resolved-path map through to each
  // chapter so it can emit the right <img src>. In "strip" mode we just tell
  // the chapter builder to drop them.
  const imageMode = args.noImages ? "strip" : "embed";
  let sceneImages = [];
  const sceneImageMap = new Map();
  if (imageMode === "embed") {
    const allBlocks = chapters.flatMap((ch) => ch.blocks);
    sceneImages = collectReferencedSceneImages(story, allBlocks);
    for (const img of sceneImages) sceneImageMap.set(img.index, img);
  }

  const files = [
    // mimetype must be first and stored uncompressed.
    { name: "mimetype", data: "application/epub+zip", store: true },
    { name: "META-INF/container.xml", data: CONTAINER_XML },
    {
      name: "OEBPS/package.opf",
      data: buildOpf({ story, chapters, cover, sceneImages, modified }),
    },
    {
      name: "OEBPS/toc.ncx",
      data: buildNcx({ story, chapters, cover }),
    },
    { name: "OEBPS/styles.css", data: buildStylesheet() },
    {
      name: "OEBPS/text/titlepage.xhtml",
      data: buildTitlePage(story, readerPassword),
    },
    {
      name: "OEBPS/text/nav.xhtml",
      data: buildNavPage({ story, chapters, hasCover: !!cover }),
    },
    {
      name: "OEBPS/text/about.xhtml",
      data: buildAboutPage(),
    },
  ];

  if (cover) {
    files.push({ name: `OEBPS/${cover.name}`, data: readFileSync(cover.src) });
    files.push({
      name: "OEBPS/text/cover.xhtml",
      data: buildCoverPage(cover),
    });
  }

  for (const img of sceneImages) {
    files.push({ name: `OEBPS/${img.internalPath}`, data: img.data });
  }

  for (const ch of chapters) {
    files.push({
      name: `OEBPS/text/${chapterFilename(ch)}`,
      data: buildChapterPage({
        title: ch.title,
        num: ch.index + 1,
        total: chapters.length,
        blocks: ch.blocks,
        story,
        imageMode,
        sceneImageMap,
      }),
    });
  }

  const outPath = args.output
    ? resolve(args.output)
    : join(DEFAULT_OUT_DIR, `${slugify(story.title)}.epub`);
  mkdirSync(dirname(outPath), { recursive: true });

  const zip = buildZip(files);
  writeFileSync(outPath, zip);
  const imageNote = sceneImages.length
    ? `, ${sceneImages.length} inline scene${sceneImages.length === 1 ? "" : "s"}`
    : imageMode === "strip"
      ? ", text-only"
      : "";
  console.log(
    `Wrote ${outPath} (${(zip.length / 1024).toFixed(1)} KB, ${chapters.length} chapters${cover ? ", with cover" : ""}${imageNote})`,
  );
}

main();
