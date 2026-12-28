/**
 * AO3-oriented story export: prose-only HTML, no scene art, no optional folds.
 */

import {
  escapeHtml,
  extractSceneTagIdentifier,
  plainTextFromInlineMarkdown,
  renderBodyBlocks,
} from "./story-render.mjs";

const MD_IMAGE_RE = /!\[[^\]]*?\]\([^)]*\)/g;
const HTML_IMG_RE = /<img\b[^>]*>/gi;
const STANDALONE_WIKI_TAG_RE = /^\[\[\s*[\s\S]+?\]\]\s*$/;
const DOC_SPAN_RE =
  /<span class="(?:doc-(?:font-(?:mono|serif|comic|pacifico)|size-[\d.]+pt|color-[0-9a-fA-F]{3,8}|align-center)(?:\s+doc-(?:font-(?:mono|serif|comic|pacifico)|size-[\d.]+pt|color-[0-9a-fA-F]{3,8}|align-center))*|doc-align-center)">([\s\S]*?)<\/span>/gi;
const DOC_SPAN_ESCAPED_RE =
  /&lt;span class=&quot;(?:doc-(?:font-(?:mono|serif|comic|pacifico)|size-[\d.]+pt|color-[0-9a-fA-F]{3,8}|align-center)(?:\s+doc-(?:font-(?:mono|serif|comic|pacifico)|size-[\d.]+pt|color-[0-9a-fA-F]{3,8}|align-center))*|doc-align-center)&quot;&gt;([\s\S]*?)&lt;\/span&gt;/gi;
const DOC_U_RE = /<u>([\s\S]*?)<\/u>/gi;
const DOC_U_ESCAPED_RE = /&lt;u&gt;([\s\S]*?)&lt;\/u&gt;/gi;
const LEFTOVER_SPAN_RE = /<\/?span\b[^>]*>/gi;
const LEFTOVER_SPAN_ESCAPED_RE = /&lt;\/?span\b[\s\S]*?&gt;/gi;

/** Remove Google-Docs sync spans / underline wrappers; keep inner text and markdown emphasis. */
export function stripDocSyncMarkupFromMarkdown(block) {
  let s = String(block || "");
  let prev;
  do {
    prev = s;
    s = s.replace(DOC_SPAN_RE, "$1");
    s = s.replace(DOC_SPAN_ESCAPED_RE, "$1");
    s = s.replace(DOC_U_RE, "$1");
    s = s.replace(DOC_U_ESCAPED_RE, "$1");
  } while (s !== prev);
  return s.replace(LEFTOVER_SPAN_RE, "").replace(LEFTOVER_SPAN_ESCAPED_RE, "");
}

export function stripMarkdownImages(block) {
  return String(block)
    .replace(MD_IMAGE_RE, "")
    .replace(HTML_IMG_RE, "")
    .replace(/[ \t]+\n/g, "\n")
    .trimEnd();
}

/** True when the block is only a reader directive ([[scene:…]], etc.). */
export function isStandaloneReaderDirectiveBlock(block) {
  if (extractSceneTagIdentifier(block) != null) return true;
  const t = String(block || "").trim();
  return STANDALONE_WIKI_TAG_RE.test(t);
}

export function sanitizeMarkdownBlockForAo3(block) {
  let b = stripDocSyncMarkupFromMarkdown(block);
  b = stripMarkdownImages(b);
  return b.trim();
}

const AO3_RENDER_OPTS = {
  expandOptionalContent: false,
  plainHeadings: false,
  sceneRenderer: () => "",
};

/**
 * Render EPUB-style chapter blocks to AO3-safe HTML (no ids/classes, no figures).
 */
export function chapterBlocksToAo3Html(blocks) {
  const kept = [];
  for (let block of blocks) {
    if (isStandaloneReaderDirectiveBlock(block)) continue;
    block = sanitizeMarkdownBlockForAo3(block);
    if (!block) continue;
    kept.push(block);
  }
  let html = renderBodyBlocks(kept, AO3_RENDER_OPTS);
  html = html.replace(/\s+id="[^"]*"/g, "").replace(/\s+class="[^"]*"/g, "");
  html = html
    .replace(/<\/p>/g, "</p>\n")
    .replace(/<\/h2>/g, "</h2>\n")
    .replace(/<\/h3>/g, "</h3>\n")
    .replace(/<hr \/>/g, "<hr />\n");
  return html.trim();
}

export function chapterTitleToAo3Html(title) {
  const plain = plainTextFromInlineMarkdown(title || "").trim();
  if (!plain) return "";
  const inner = escapeHtml(plain);
  return `<h2>${inner}</h2>\n`;
}