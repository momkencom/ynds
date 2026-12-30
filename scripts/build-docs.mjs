import { readFile, mkdir, writeFile, copyFile, rm } from "node:fs/promises";
import { resolve, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));
export function escapeHtml(value) { return String(value).replace(/[&<>"']/gu, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]); }
function safeLinkTarget(value) {
  const target = String(value).trim();
  if (!target || target.startsWith("//") || /[\r\n<>"']/u.test(target)) return null;
  return /^(?:https?:\/\/|mailto:|#|\/|\.\.?\/|[a-z\d_.-]+\/)/iu.test(target) ? target : null;
}
export function renderInlineMarkdown(value) {
  const codeSegments = []; const linkSegments = [];
  let source = String(value).replace(/\x60([^\x60]+)\x60/gu, (_match, code) => { const marker = `@@YNDSCODE${codeSegments.length}@@`; codeSegments.push(`<code>${escapeHtml(code)}</code>`); return marker; });
  source = source.replace(/\[([^\]]+)\]\(([^)]+)\)/gu, (_match, label, rawTarget) => { const target = safeLinkTarget(rawTarget); if (!target) return label; const marker = `@@YNDSLINK${linkSegments.length}@@`; const external = /^https?:\/\//iu.test(target); linkSegments.push(`<a href="${escapeHtml(target)}"${external ? ' rel="noopener noreferrer"' : ""}>${escapeHtml(label)}</a>`); return marker; });
  let html = escapeHtml(source).replace(/\*\*(.+?)\*\*/gu, "<strong>$1</strong>").replace(/\*(.+?)\*/gu, "<em>$1</em>");
  codeSegments.forEach((code, index) => { html = html.replace(`@@YNDSCODE${index}@@`, code); }); linkSegments.forEach((link, index) => { html = html.replace(`@@YNDSLINK${index}@@`, link); }); return html;
}
export function renderMarkdown(markdown) {
  const lines = String(markdown).replace(/\r\n?/gu, "\n").split("\n");
  const output = []; let paragraph = []; let listType = null; let tableRows = []; let codeFence = null; let codeLines = [];
  const flushParagraph = () => { if (paragraph.length) { output.push(`<p>${renderInlineMarkdown(paragraph.join(" "))}</p>`); paragraph = []; } };
  const closeList = () => { if (listType) { output.push(`</${listType}>`); listType = null; } };
  const flushTable = () => { if (!tableRows.length) return; const rows = tableRows.map((line) => line.trim().replace(/^\||\|$/gu, "").split("|").map((cell) => cell.trim())); const header = rows[0] ?? []; const bodyRows = rows.slice(1).filter((row) => !row.every((cell) => /^:?-{3,}:?$/u.test(cell))); output.push('<div class="table-scroll"><table><thead><tr>'); header.forEach((cell) => output.push(`<th scope="col">${renderInlineMarkdown(cell)}</th>`)); output.push("</tr></thead><tbody>"); bodyRows.forEach((row) => { output.push("<tr>"); header.forEach((_cell, index) => output.push(`<td>${renderInlineMarkdown(row[index] ?? "")}</td>`)); output.push("</tr>"); }); output.push("</tbody></table></div>"); tableRows = []; };
  for (const line of lines) {
    const fence = line.match(/^\s*(`{3,}|~{3,})([\w-]*)\s*$/u);
    if (codeFence) { if (fence && fence[1][0] === codeFence[0]) { output.push(`<pre><code${codeFence[1] ? ` class="language-${escapeHtml(codeFence[1])}"` : ""}>${escapeHtml(codeLines.join("\n"))}</code></pre>`); codeFence = null; codeLines = []; } else codeLines.push(line); continue; }
    if (fence) { flushParagraph(); closeList(); flushTable(); codeFence = [fence[1][0], fence[2]]; continue; }
    if (!line.trim()) { flushParagraph(); closeList(); flushTable(); continue; }
    if (/^\s*(?:---+|\*\*\*+)\s*$/u.test(line)) { flushParagraph(); closeList(); flushTable(); output.push("<hr>"); continue; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/u);
    if (heading) { flushParagraph(); closeList(); flushTable(); const level = heading[1].length; const text = heading[2].replace(/\s+#+\s*$/u, ""); const id = text.normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/gu, "").toLowerCase(); output.push(`<h${level} id="${escapeHtml(id)}">${renderInlineMarkdown(text)}</h${level}>`); continue; }
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) { flushParagraph(); closeList(); tableRows.push(line); continue; }
    if (/^>\s?/u.test(line)) { flushParagraph(); closeList(); flushTable(); output.push(`<blockquote><p>${renderInlineMarkdown(line.replace(/^>\s?/u, ""))}</p></blockquote>`); continue; }
    const unordered = line.match(/^\s*[-*+]\s+(.+)$/u); const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/u);
    if (unordered || ordered) { flushParagraph(); flushTable(); const nextType = unordered ? "ul" : "ol"; if (listType && listType !== nextType) closeList(); if (!listType) { listType = nextType; output.push(`<${listType}>`); } output.push(`<li>${renderInlineMarkdown((unordered ?? ordered)[1])}</li>`); continue; }
    closeList(); flushTable(); paragraph.push(line.trim());
  }
  if (codeFence) output.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`); flushParagraph(); closeList(); flushTable(); return output.join("\n");
}
function assertSafeCatalog(catalog) {
  if (!catalog || !catalog.site || !catalog.categories || !Array.isArray(catalog.documents)) throw new TypeError("Documentation catalog must define site, categories, and documents.");
  const slugs = new Set();
  for (const document of catalog.documents) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(document.slug)) throw new TypeError(`Invalid documentation slug: ${document.slug}`);
    if (slugs.has(document.slug)) throw new TypeError(`Duplicate documentation slug: ${document.slug}`); slugs.add(document.slug);
    if (!catalog.categories[document.category]) throw new TypeError(`Unknown category: ${document.category}`);
    if (isAbsolute(document.sourcePath) || document.sourcePath.split(/[\\/]/u).includes("..")) throw new TypeError(`Unsafe documentation source path: ${document.sourcePath}`);
    if (!document.sourcePath.endsWith(".md")) throw new TypeError(`Documentation source must be Markdown: ${document.sourcePath}`);
    for (const language of ["ar", "en"]) if (!document.title?.[language] || !document.summary?.[language]) throw new TypeError(`Missing bilingual metadata for ${document.slug} (${language})`);
  }
  return slugs;
}
function assertSafeTranslationPath(path, slug) { if (typeof path !== "string" || !path.endsWith(".md") || isAbsolute(path) || path.split(/[\\/]/u).includes("..")) throw new TypeError(`Unsafe Arabic translation path for ${slug}`); }
export function validateTranslationCoverage(catalog, translations, exceptions = {}) {
  const slugs = assertSafeCatalog(catalog);
  if (!translations || typeof translations !== "object" || Array.isArray(translations) || !exceptions || typeof exceptions !== "object" || Array.isArray(exceptions)) throw new TypeError("Translation registries must be objects.");
  for (const slug of [...Object.keys(translations), ...Object.keys(exceptions)]) if (!slugs.has(slug)) throw new TypeError(`Unknown translation registry slug: ${slug}`);
  for (const document of catalog.documents) {
    const translationPath = translations[document.slug]?.ar;
    if (translationPath) { assertSafeTranslationPath(translationPath, document.slug); if (exceptions[document.slug]) throw new TypeError(`Article ${document.slug} cannot have both a translation and an exception.`); continue; }
    const exception = exceptions[document.slug];
    if (!exception || typeof exception.reason !== "string" || !exception.reason.trim() || typeof exception.owner !== "string" || !exception.owner.trim() || typeof exception.approvedBy !== "string" || !exception.approvedBy.trim() || !/^\d{4}-\d{2}-\d{2}$/u.test(exception.remediationDate ?? "")) throw new TypeError(`Published article ${document.slug} requires an Arabic translation or an approved, time-bound exception.`);
  }
  return { translatedCount: Object.keys(translations).length, exceptionCount: Object.keys(exceptions).length };
}
export async function buildDocsSite({ rootDir = repositoryRoot, outDir = resolve(rootDir, "dist/docs") } = {}) {
  const catalog = JSON.parse(await readFile(join(rootDir, "docs/site/catalog.json"), "utf8"));
  const translations = JSON.parse(await readFile(join(rootDir, "docs/site/translations.json"), "utf8"));
  const exceptions = JSON.parse(await readFile(join(rootDir, "docs/site/translation-exceptions.json"), "utf8"));
  const coverage = validateTranslationCoverage(catalog, translations, exceptions);
  const sourceTemplate = await readFile(join(rootDir, "apps/docs/src/article.html"), "utf8");
  const documents = []; const articlesDir = join(outDir, "articles"); const assetsDir = join(outDir, "assets");
  await rm(outDir, { recursive: true, force: true }); await mkdir(articlesDir, { recursive: true }); await mkdir(assetsDir, { recursive: true });
  for (const document of catalog.documents) {
    const englishMarkdown = await readFile(join(rootDir, document.sourcePath), "utf8");
    const arabicPath = translations[document.slug]?.ar ?? null;
    const arabicMarkdown = arabicPath ? await readFile(join(rootDir, arabicPath), "utf8") : null;
    const sourceUrl = `https://github.com/momkencom/ynds/blob/main/${document.sourcePath.split("/").map(encodeURIComponent).join("/")}`;
    const article = sourceTemplate.replaceAll("{{SLUG}}", escapeHtml(document.slug)).replaceAll("{{TITLE_AR}}", escapeHtml(document.title.ar)).replaceAll("{{TITLE_EN}}", escapeHtml(document.title.en)).replaceAll("{{SUMMARY_AR}}", escapeHtml(document.summary.ar)).replaceAll("{{SUMMARY_EN}}", escapeHtml(document.summary.en)).replaceAll("{{SOURCE_URL}}", escapeHtml(sourceUrl)).replaceAll("{{BODY_HTML_AR}}", arabicMarkdown ? renderMarkdown(arabicMarkdown) : "").replaceAll("{{BODY_HTML_EN}}", renderMarkdown(englishMarkdown)).replaceAll("{{AR_BODY_HIDDEN}}", arabicMarkdown ? "" : " hidden");
    await writeFile(join(articlesDir, `${document.slug}.html`), article, "utf8");
    documents.push({ slug: document.slug, sourcePath: document.sourcePath, arabicSourcePath: arabicPath, hasArabicBody: Boolean(arabicMarkdown), sourceUrl, category: document.category, title: document.title, summary: document.summary, searchText: [document.title.ar, document.title.en, document.summary.ar, document.summary.en, englishMarkdown, arabicMarkdown ?? ""].join(" ") });
  }
  await copyFile(join(rootDir, "apps/docs/src/index.html"), join(outDir, "index.html")); await copyFile(join(rootDir, "apps/docs/src/styles.css"), join(assetsDir, "styles.css")); await copyFile(join(rootDir, "apps/docs/src/app.js"), join(assetsDir, "app.js"));
  await writeFile(join(outDir, "search-index.json"), JSON.stringify({ site: catalog.site, categories: catalog.categories, documents, translationCoverage: coverage }, null, 2) + "\n", "utf8"); await writeFile(join(outDir, ".nojekyll"), "", "utf8");
  return { outputDir: outDir, documentCount: documents.length, arabicTranslationCount: coverage.translatedCount, translationExceptionCount: coverage.exceptionCount };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const result = await buildDocsSite(); process.stdout.write(`Built YNDS docs portal: ${result.documentCount} documents (${result.arabicTranslationCount} Arabic translations; ${result.translationExceptionCount} approved exceptions) -> ${result.outputDir}\n`); }
