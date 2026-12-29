import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDocsSite, renderMarkdown } from "./build-docs.mjs";

const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));

test("Markdown renderer escapes raw HTML and unsafe links", () => {
  const html = renderMarkdown("# Heading\n\n<script>alert(1)</script>\n\n[unsafe](javascript:alert(1)) and **safe emphasis**.\n\n```html\n<img src=x onerror=alert(1)>\n```");
  assert.ok(html.includes("<h1"));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes('href="javascript:'));
  assert.ok(html.includes("<strong>safe emphasis</strong>"));
  assert.ok(html.includes("&lt;img"));
});

test("Markdown renderer supports lists, tables, code fences and blockquotes", () => {
  const html = renderMarkdown("| Name | Value |\n| --- | --- |\n| A | B |\n\n- One\n- Two\n\n> Note\n\n```ts\nconst x = 1;\n```");
  assert.ok(html.includes("<table>"));
  assert.ok(html.includes("<ul>"));
  assert.ok(html.includes("<blockquote>"));
  assert.ok(html.includes('class="language-ts"'));
});

test("docs portal build emits bilingual index, article pages and searchable metadata", async () => {
  const outDir = await mkdtemp(join(tmpdir(), "ynds-docs-"));
  try {
    const result = await buildDocsSite({ rootDir: repositoryRoot, outDir: join(outDir, "site") });
    assert.ok(result.documentCount >= 18);
    const index = await readFile(join(result.outputDir, "index.html"), "utf8");
    const search = JSON.parse(await readFile(join(result.outputDir, "search-index.json"), "utf8"));
    const article = await readFile(join(result.outputDir, "articles", "rtl-ltr-foundations.html"), "utf8");
    const governanceArticle = await readFile(join(result.outputDir, "articles", "governance-portal.html"), "utf8");
    const pilotArticle = await readFile(join(result.outputDir, "articles", "institutional-pilot-plan.html"), "utf8");
    assert.ok(index.includes('lang="ar"'));
    assert.ok(index.includes('id="language-toggle"'));
    assert.ok(index.includes('data-i18n-aria-label="searchRegion"'));
    assert.ok(index.includes('data-i18n-aria-label="categoryNav"'));
    assert.ok(search.documents.some((document) => document.title.ar && document.title.en));
    assert.ok(search.documents.some((document) => document.searchText.includes("bidirectional")));
    assert.ok(article.includes('class="prose" lang="en" dir="ltr"'));
    assert.ok(article.includes("RTL and LTR"));
    assert.ok(governanceArticle.includes("Governance portal foundation"));
    assert.ok(governanceArticle.includes("non-authoritative"));
    assert.ok(governanceArticle.includes('dir="ltr"'));
    assert.ok(governanceArticle.includes("scope"));
    assert.ok(search.documents.some((document) => document.slug === "governance-portal" && document.searchText.includes("external approval")));
    assert.ok(pilotArticle.includes("خطة قبول التجربة المؤسسية"));
    assert.ok(pilotArticle.includes("Institutional pilot acceptance plan"));
    assert.ok(pilotArticle.includes("synthetic or irreversibly anonymized test data"));
    assert.ok(search.documents.some((document) => document.slug === "institutional-pilot-plan" && document.searchText.includes("conformance checklist")));
    await stat(join(result.outputDir, "assets", "app.js"));
    await stat(join(result.outputDir, "assets", "styles.css"));
    await stat(join(result.outputDir, ".nojekyll"));
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
});
