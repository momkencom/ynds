import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDocsSite, renderMarkdown, validateTranslationCoverage } from "./build-docs.mjs";

const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));

test("Markdown renderer escapes raw HTML and unsafe links", () => {
  const html = renderMarkdown("# Heading\n\n<script>alert(1)</script>\n\n[unsafe](javascript:alert(1)) and **safe emphasis**.\n\n```html\n<img src=x onerror=alert(1)>\n```");
  assert.ok(html.includes("<h1")); assert.ok(html.includes("&lt;script&gt;")); assert.ok(!html.includes("<script>")); assert.ok(!html.includes('href="javascript:')); assert.ok(html.includes("<strong>safe emphasis</strong>")); assert.ok(html.includes("&lt;img"));
});

test("Markdown renderer supports lists, tables, code fences and blockquotes", () => {
  const html = renderMarkdown("| Name | Value |\n| --- | --- |\n| A | B |\n\n- One\n- Two\n\n> Note\n\n```ts\nconst x = 1;\n```");
  assert.ok(html.includes("<table>")); assert.ok(html.includes("<ul>")); assert.ok(html.includes("<blockquote>")); assert.ok(html.includes('class="language-ts"'));
});

test("translation coverage rejects missing, unapproved, and conflicting entries", () => {
  const catalog = { site: {}, categories: { standards: {} }, documents: [{ slug: "example", category: "standards", sourcePath: "docs/example.md", title: { ar: "مثال", en: "Example" }, summary: { ar: "ملخص", en: "Summary" } }] };
  assert.deepEqual(validateTranslationCoverage(catalog, { example: { ar: "docs/ar/example.md" } }), { translatedCount: 1, exceptionCount: 0 });
  assert.throws(() => validateTranslationCoverage(catalog, {}), /requires an Arabic translation/u);
  assert.throws(() => validateTranslationCoverage(catalog, {}, { example: { reason: "pending", owner: "docs-team", approvedBy: "maintainer" } }), /time-bound exception/u);
  assert.deepEqual(validateTranslationCoverage(catalog, {}, { example: { reason: "translation review", owner: "docs-team", approvedBy: "maintainer", remediationDate: "2027-02-01" } }), { translatedCount: 0, exceptionCount: 1 });
  assert.throws(() => validateTranslationCoverage(catalog, { example: { ar: "docs/ar/example.md" } }, { example: { reason: "duplicate", owner: "docs-team", approvedBy: "maintainer", remediationDate: "2027-02-01" } }), /both a translation and an exception/u);
});

test("docs portal builds Arabic and English bodies for every published article", async () => {
  const outDir = await mkdtemp(join(tmpdir(), "ynds-docs-"));
  try {
    const result = await buildDocsSite({ rootDir: repositoryRoot, outDir: join(outDir, "site") });
    assert.equal(result.documentCount, 24); assert.equal(result.arabicTranslationCount, 24); assert.equal(result.translationExceptionCount, 0);
    const index = await readFile(join(result.outputDir, "index.html"), "utf8");
    const search = JSON.parse(await readFile(join(result.outputDir, "search-index.json"), "utf8"));
    const article = async (slug) => readFile(join(result.outputDir, "articles", `${slug}.html`), "utf8");
    const charter = await article("project-charter"); const architecture = await article("architecture");
    const dtcg = await article("dtcg-token-pipeline"); const localization = await article("localization-utilities");
    const typography = await article("typography-tokens"); const servicePattern = await article("government-service-discovery");
    const trackingPattern = await article("application-tracking"); const approvalPattern = await article("document-approval-workflow");
    const governance = await article("governance"); const contributing = await article("contributing");
    const security = await article("security"); const conduct = await article("code-of-conduct");
    const readme = await article("repository-overview"); const storybook = await article("storybook-component-explorer");
    const governancePortal = await article("governance-portal"); const pilotPlan = await article("institutional-pilot-plan");
    assert.ok(index.includes('lang="ar"')); assert.ok(index.includes('id="language-toggle"')); assert.ok(index.includes('data-i18n-aria-label="searchRegion"')); assert.ok(index.includes('data-i18n-aria-label="categoryNav"'));
    assert.equal(search.documents.length, 24); assert.ok(search.documents.every((item) => item.title.ar && item.title.en && item.hasArabicBody === true));
    assert.equal(search.translationCoverage.translatedCount, 24); assert.equal(search.translationCoverage.exceptionCount, 0);
    assert.ok(charter.includes('id="article-body-ar" class="prose" lang="ar" dir="rtl"')); assert.ok(charter.includes("ميثاق مشروع YNDS"));
    assert.ok(architecture.includes("النواة الوطنية المشتركة")); assert.ok(dtcg.includes("مصدر الرموز وخط بنائها وفق DTCG")); assert.ok(localization.includes("أدوات التوطين"));
    assert.ok(typography.includes("نموذج رموز الطباعة العربية واللاتينية")); assert.ok(servicePattern.includes("نمط اكتشاف الخدمات الحكومية"));
    assert.ok(trackingPattern.includes("نمط تتبع الطلبات")); assert.ok(approvalPattern.includes("أنماط مراجعة الوثائق وسير الموافقة"));
    assert.ok(governance.includes("حوكمة YNDS")); assert.ok(contributing.includes("المساهمة في YNDS"));
    assert.ok(security.includes("سياسة الأمن")); assert.ok(conduct.includes("مدونة السلوك"));
    assert.ok(readme.includes("النظام الوطني للتصميم الرقمي في اليمن")); assert.ok(storybook.includes("مستكشف مكوّنات Storybook"));
    assert.ok(governancePortal.includes("أساس بوابة الحوكمة")); assert.ok(pilotPlan.includes("خطة قبول التجربة المؤسسية"));
    assert.ok(charter.includes('id="article-body-en" class="prose" lang="en" dir="ltr" hidden'));
    await stat(join(result.outputDir, "assets", "app.js")); await stat(join(result.outputDir, "assets", "styles.css")); await stat(join(result.outputDir, ".nojekyll"));
  } finally { await rm(outDir, { recursive: true, force: true }); }
});
