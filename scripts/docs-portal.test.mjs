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
    assert.equal(result.documentCount, 24); assert.equal(result.arabicTranslationCount, 20);
    const index = await readFile(join(result.outputDir, "index.html"), "utf8");
    const search = JSON.parse(await readFile(join(result.outputDir, "search-index.json"), "utf8"));
    const article = async (slug) => readFile(join(result.outputDir, "articles", `${slug}.html`), "utf8");
    const charter = await article("project-charter"); const architecture = await article("architecture");
    const dtcg = await article("dtcg-token-pipeline"); const localization = await article("localization-utilities");
    const typography = await article("typography-tokens"); const servicePattern = await article("government-service-discovery");
    const trackingPattern = await article("application-tracking"); const approvalPattern = await article("document-approval-workflow");
    const governance = await article("governance"); const contributing = await article("contributing");
    const security = await article("security"); const conduct = await article("code-of-conduct");
    const governanceArticle = await article("governance-portal"); const pilotArticle = await article("institutional-pilot-plan");
    assert.ok(index.includes('lang="ar"')); assert.ok(index.includes('id="language-toggle"')); assert.ok(index.includes('data-i18n-aria-label="searchRegion"')); assert.ok(index.includes('data-i18n-aria-label="categoryNav"'));
    assert.ok(search.documents.some((item) => item.title.ar && item.title.en));
    assert.ok(search.documents.some((item) => item.slug === "project-charter" && item.hasArabicBody === true && item.searchText.includes("النطاق")));
    assert.ok(search.documents.some((item) => item.slug === "institution-theme-api" && item.hasArabicBody === true));
    assert.ok(charter.includes('id="article-body-ar" class="prose" lang="ar" dir="rtl"')); assert.ok(charter.includes("ميثاق مشروع YNDS"));
    assert.ok(architecture.includes("النواة الوطنية المشتركة")); assert.ok(dtcg.includes("مصدر الرموز وخط بنائها وفق DTCG")); assert.ok(localization.includes("أدوات التوطين"));
    assert.ok(typography.includes("نموذج رموز الطباعة العربية واللاتينية")); assert.ok(servicePattern.includes("نمط اكتشاف الخدمات الحكومية"));
    assert.ok(trackingPattern.includes("نمط تتبع الطلبات")); assert.ok(approvalPattern.includes("أنماط مراجعة الوثائق وسير الموافقة"));
    assert.ok(governance.includes("حوكمة YNDS")); assert.ok(contributing.includes("المساهمة في YNDS"));
    assert.ok(security.includes("سياسة الأمن")); assert.ok(conduct.includes("مدونة السلوك"));
    assert.ok(governanceArticle.includes('id="article-body-ar" class="prose" lang="ar" dir="rtl" hidden')); assert.ok(governanceArticle.includes('id="article-body-en" class="prose" lang="en" dir="ltr"')); assert.ok(governanceArticle.includes("Governance portal foundation"));
    assert.ok(pilotArticle.includes("Institutional pilot acceptance plan"));
    assert.ok(search.documents.some((item) => item.slug === "governance-portal" && item.hasArabicBody === false && item.searchText.includes("external approval")));
    await stat(join(result.outputDir, "assets", "app.js")); await stat(join(result.outputDir, "assets", "styles.css")); await stat(join(result.outputDir, ".nojekyll"));
  } finally { await rm(outDir, { recursive: true, force: true }); }
});
