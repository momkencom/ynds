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
  assert.ok(html.includes("<h1")); assert.ok(html.includes("&lt;script&gt;")); assert.ok(!html.includes("<script>")); assert.ok(!html.includes('href="javascript:')); assert.ok(html.includes("<strong>safe emphasis</strong>")); assert.ok(html.includes("&lt;img"));
});

test("Markdown renderer supports lists, tables, code fences and blockquotes", () => {
  const html = renderMarkdown("| Name | Value |\n| --- | --- |\n| A | B |\n\n- One\n- Two\n\n> Note\n\n```ts\nconst x = 1;\n```");
  assert.ok(html.includes("<table>")); assert.ok(html.includes("<ul>")); assert.ok(html.includes("<blockquote>")); assert.ok(html.includes('class="language-ts"'));
});

test("docs portal builds bilingual article bodies and explicitly marks English-only fallbacks", async () => {
  const outDir = await mkdtemp(join(tmpdir(), "ynds-docs-"));
  try {
    const result = await buildDocsSite({ rootDir: repositoryRoot, outDir: join(outDir, "site") });
    assert.equal(result.documentCount, 24); assert.equal(result.arabicTranslationCount, 16);
    const index = await readFile(join(result.outputDir, "index.html"), "utf8");
    const search = JSON.parse(await readFile(join(result.outputDir, "search-index.json"), "utf8"));
    const charter = await readFile(join(result.outputDir, "articles", "project-charter.html"), "utf8");
    const architecture = await readFile(join(result.outputDir, "articles", "architecture.html"), "utf8");
    const dtcg = await readFile(join(result.outputDir, "articles", "dtcg-token-pipeline.html"), "utf8");
    const localization = await readFile(join(result.outputDir, "articles", "localization-utilities.html"), "utf8");
    const typography = await readFile(join(result.outputDir, "articles", "typography-tokens.html"), "utf8");
    const servicePattern = await readFile(join(result.outputDir, "articles", "government-service-discovery.html"), "utf8");
    const trackingPattern = await readFile(join(result.outputDir, "articles", "application-tracking.html"), "utf8");
    const approvalPattern = await readFile(join(result.outputDir, "articles", "document-approval-workflow.html"), "utf8");
    const governanceArticle = await readFile(join(result.outputDir, "articles", "governance-portal.html"), "utf8");
    const pilotArticle = await readFile(join(result.outputDir, "articles", "institutional-pilot-plan.html"), "utf8");
    assert.ok(index.includes('lang="ar"')); assert.ok(index.includes('id="language-toggle"')); assert.ok(index.includes('data-i18n-aria-label="searchRegion"')); assert.ok(index.includes('data-i18n-aria-label="categoryNav"'));
    assert.ok(search.documents.some((item) => item.title.ar && item.title.en));
    assert.ok(search.documents.some((item) => item.slug === "project-charter" && item.hasArabicBody === true && item.searchText.includes("النطاق")));
    assert.ok(search.documents.some((item) => item.slug === "institution-theme-api" && item.hasArabicBody === true));
    assert.ok(charter.includes('id="article-body-ar" class="prose" lang="ar" dir="rtl"')); assert.ok(charter.includes("ميثاق مشروع YNDS"));
    assert.ok(architecture.includes("النواة الوطنية المشتركة")); assert.ok(dtcg.includes("مصدر الرموز وخط بنائها وفق DTCG")); assert.ok(localization.includes("أدوات التوطين"));
    assert.ok(typography.includes("نموذج رموز الطباعة العربية واللاتينية")); assert.ok(servicePattern.includes("نمط اكتشاف الخدمات الحكومية"));
    assert.ok(trackingPattern.includes("نمط تتبع الطلبات")); assert.ok(approvalPattern.includes("أنماط مراجعة الوثائق وسير الموافقة"));
    assert.ok(governanceArticle.includes('id="article-body-ar" class="prose" lang="ar" dir="rtl" hidden')); assert.ok(governanceArticle.includes('id="article-body-en" class="prose" lang="en" dir="ltr"')); assert.ok(governanceArticle.includes("Governance portal foundation"));
    assert.ok(pilotArticle.includes("Institutional pilot acceptance plan"));
    assert.ok(search.documents.some((item) => item.slug === "governance-portal" && item.hasArabicBody === false && item.searchText.includes("external approval")));
    await stat(join(result.outputDir, "assets", "app.js")); await stat(join(result.outputDir, "assets", "styles.css")); await stat(join(result.outputDir, ".nojekyll"));
  } finally { await rm(outDir, { recursive: true, force: true }); }
});
