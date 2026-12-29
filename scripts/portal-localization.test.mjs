import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFile(join(root, path), "utf8");

test("article locale switching updates body language, direction, and translation disclosure", async () => {
  const [app, template] = await Promise.all([read("apps/docs/src/app.js"), read("apps/docs/src/article.html")]);
  assert.match(app, /document\.documentElement\.lang = language/u);
  assert.match(app, /document\.documentElement\.dir = language === "ar" \? "rtl" : "ltr"/u);
  assert.match(app, /item\.hasArabicBody === true/u);
  assert.match(app, /sourceNote\.hidden = language !== "ar" \|\| showArabic/u);
  assert.match(app, /localStorage\.setItem\("ynds-docs-language"/u);
  assert.match(template, /id="article-body-ar" class="prose" lang="ar" dir="rtl"/u);
  assert.match(template, /id="article-body-en" class="prose" lang="en" dir="ltr" hidden/u);
  assert.match(template, /id="source-note"[^>]*hidden/u);
});

test("portal language controls expose explicit accessible names and preserve reduced motion", async () => {
  const [index, css] = await Promise.all([read("apps/docs/src/index.html"), read("apps/docs/src/styles.css")]);
  assert.match(index, /id="language-toggle"[^>]*aria-label=/u);
  assert.match(index, /class="skip-link" href="#main"/u);
  assert.match(index, /aria-live="polite" aria-atomic="true"/u);
  assert.match(css, /:focus-visible/u);
  assert.match(css, /prefers-reduced-motion: reduce/u);
  assert.match(css, /@media \(max-width: 52rem\)/u);
});
