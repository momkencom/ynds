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
  assert.ok(css.includes(":lang(ar)"));
  assert.ok(css.includes(":lang(en)"));
  assert.ok(css.includes("--ynds-font-family-arabic"));
  assert.ok(css.includes("--ynds-font-family-latin"));
  assert.ok(css.includes("letter-spacing: normal"));
  assert.ok(css.includes("line-height-arabic"));
  assert.ok(css.includes("line-height-latin"));
});

test("typography layout uses logical sizing and preserves inline code direction isolation", async () => {
  const css = await readFile(new URL("packages/typography/src/typography.css", root), "utf8");
  assert.ok(css.includes("max-inline-size"));
  assert.ok(css.includes("margin-block-start"));
  assert.ok(css.includes("direction: ltr"));
  assert.ok(css.includes("unicode-bidi: isolate"));
  assert.doesNotMatch(css, /(?:margin|padding|inset)-(?:left|right)\s*:/u);
});
