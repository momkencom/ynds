import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = resolve(root, "dist/docs");
const storybookRequire = createRequire(resolve(root, ".storybook/package.json"));
const { chromium } = storybookRequire("playwright");
const axe = storybookRequire("axe-core");
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", "http://127.0.0.1");
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    const target = resolve(output, `.${pathname}`);
    if (target !== output && !target.startsWith(`${output}${sep}`)) { response.writeHead(403).end("Forbidden"); return; }
    const content = await readFile(target);
    response.writeHead(200, { "content-type": mime[extname(target)] ?? "application/octet-stream", "cache-control": "no-store" });
    response.end(content);
  } catch { response.writeHead(404).end("Not found"); }
});

function assertNoPageOverflow(page, label) {
  return page.evaluate((name) => {
    const width = document.documentElement.scrollWidth;
    const viewport = document.documentElement.clientWidth;
    if (width > viewport + 1) throw new Error(`${name}: horizontal page overflow ${width}px > ${viewport}px`);
  }, label);
}
async function runAxe(page, label) {
  await page.addScriptTag({ content: axe.source });
  const result = await page.evaluate(async () => window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } }));
  const violations = result.violations.map((item) => `${item.id} (${item.impact}): ${item.nodes.map((node) => node.target.join(", ")).join("; ")}`);
  assert.deepEqual(violations, [], `${label} axe violations:\n${violations.join("\n")}`);
}

await new Promise((resolveListen, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolveListen); });
const address = server.address();
const baseUrl = `http://127.0.0.1:${address.port}`;
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });

  await page.goto(`${baseUrl}/index.html`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.documentElement.lang === "ar" && document.documentElement.dir === "rtl");
  assert.equal(await page.locator("#language-toggle").getAttribute("aria-label"), "Switch to English");
  assert.equal(await page.locator("#results-list .result-card").count(), 24);
  await assertNoPageOverflow(page, "Arabic desktop index");
  await runAxe(page, "Arabic desktop index");

  await page.locator("#language-toggle").focus();
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.documentElement.lang === "en" && document.documentElement.dir === "ltr");
  assert.equal(await page.evaluate(() => localStorage.getItem("ynds-docs-language")), "en");
  await assertNoPageOverflow(page, "English desktop index");
  await runAxe(page, "English desktop index");

  await page.setViewportSize({ width: 320, height: 780 });
  await assertNoPageOverflow(page, "English 320px index");
  await page.locator("#language-toggle").click();
  await page.waitForFunction(() => document.documentElement.lang === "ar" && document.documentElement.dir === "rtl");
  await assertNoPageOverflow(page, "Arabic 320px index");
  await runAxe(page, "Arabic 320px index");

  await page.goto(`${baseUrl}/articles/project-charter.html`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector("#article-body-ar")?.hidden === false);
  assert.equal(await page.locator("#article-body-en").isHidden(), true);
  await assertNoPageOverflow(page, "Arabic 320px article");
  await runAxe(page, "Arabic 320px article");

  await page.locator("#language-toggle").click();
  await page.waitForFunction(() => document.documentElement.lang === "en" && document.querySelector("#article-body-en")?.hidden === false);
  assert.equal(await page.locator("#article-body-ar").isHidden(), true);
  await assertNoPageOverflow(page, "English 320px article");
  await runAxe(page, "English 320px article");

  await page.setViewportSize({ width: 640, height: 900 });
  await assertNoPageOverflow(page, "English 200-percent-equivalent article viewport");
  console.log("Portal browser checks passed: Arabic RTL, English LTR, keyboard locale toggle, persisted locale, 320px reflow, 640px zoom-equivalent viewport, reduced motion, and axe WCAG 2.2 AA scans.");
} finally {
  await browser?.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
