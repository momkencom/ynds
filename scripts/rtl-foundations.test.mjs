import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);

test("RTL stylesheet uses CSS logical properties for directional layout", async () => {
  const css = await readFile(new URL("packages/rtl/src/direction.css", root), "utf8");

  for (const declaration of [
    "text-align: start",
    "text-align: end",
    "margin-inline-start",
    "margin-inline-end",
    "padding-inline",
    "padding-block",
    "margin-block-start",
    "column-gap",
    "row-gap",
    ":dir(rtl)",
    "unicode-bidi: isolate",
  ]) {
    assert.ok(css.includes(declaration), `Missing direction-aware declaration: ${declaration}`);
  }

  assert.doesNotMatch(css, /(?:margin|padding|inset|border)-(?:left|right)\s*:/u);
  assert.doesNotMatch(css, /text-align:\s*(?:left|right)\b/u);
});

test("RTL standard documents semantic direction, mixed-script isolation, and responsive checks", async () => {
  const doc = await readFile(
    new URL("docs/standards/RTL_LTR_FOUNDATIONS.md", root),
    "utf8",
  );

  for (const requirement of [
    'lang="ar" dir="rtl"',
    'lang="en" dir="ltr"',
    'dir="auto"',
    "<bdi>",
    "DOM reading order",
    "320 CSS px",
    "400% zoom",
    "keyboard",
    "WCAG",
  ]) {
    assert.ok(doc.includes(requirement), `Missing RTL/LTR standard requirement: ${requirement}`);
  }
});

test("RTL package documents token import order and semantic direction ownership", async () => {
  const readme = await readFile(new URL("packages/rtl/README.md", root), "utf8");

  assert.ok(readme.indexOf("tokens/dist/tokens.css") < readme.indexOf("direction.css"));
  assert.match(readme, /lang="ar" dir="rtl"/u);
  assert.match(readme, /<bdi>/u);
});
