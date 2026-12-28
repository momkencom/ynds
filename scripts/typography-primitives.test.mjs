import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);

test("typography package exposes semantic text, heading, and prose primitives", async () => {
  const css = await readFile(new URL("packages/typography/src/typography.css", root), "utf8");
  for (const selector of [
    ".ynds-typography", ".ynds-type-caption", ".ynds-type-body-sm",
    ".ynds-type-body", ".ynds-type-body-lg", ".ynds-type-label",
    ".ynds-type-title-sm", ".ynds-type-title", ".ynds-type-title-lg",
    ".ynds-heading-1", ".ynds-heading-2", ".ynds-heading-3", ".ynds-prose",
  ]) {
    assert.ok(css.includes(selector), "Missing typography primitive: " + selector);
  }
});

test("Arabic and English font slots follow language metadata and preserve Arabic shaping defaults", async () => {
  const css = await readFile(new URL("packages/typography/src/typography.css", root), "utf8");
  assert.match(css, /:lang\\(ar\\)/u);
  assert.match(css, /:lang\\(en\\)/u);
  assert.match(css, /--ynds-font-family-arabic/u);
  assert.match(css, /--ynds-font-family-latin/u);
  assert.match(css, /letter-spacing:\\s*normal/u);
  assert.match(css, /line-height-arabic/u);
  assert.match(css, /line-height-latin/u);
});

test("typography layout uses logical sizing and preserves inline code direction isolation", async () => {
  const css = await readFile(new URL("packages/typography/src/typography.css", root), "utf8");
  assert.match(css, /max-inline-size/u);
  assert.match(css, /margin-block-start/u);
  assert.match(css, /direction:\\s*ltr/u);
  assert.match(css, /unicode-bidi:\\s*isolate/u);
  assert.doesNotMatch(css, /(?:margin|padding|inset)-(?:left|right)\\s*:/u);
});
