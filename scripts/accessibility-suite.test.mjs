import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));

async function read(path) {
  return readFile(join(root, path), "utf8");
}

test("Storybook runs blocking axe checks including color contrast", async () => {
  const [preview, main] = await Promise.all([
    read(".storybook/preview.tsx"),
    read(".storybook/main.ts"),
  ]);

  assert.match(main, /@storybook\/addon-a11y/);
  assert.match(preview, /a11y:\s*\{[\s\S]*test:\s*"error"/);
  assert.match(preview, /id:\s*"color-contrast"[\s\S]*enabled:\s*true/);
});

test("accessibility regression story covers both LTR and RTL tabs, semantics, and responsive layout", async () => {
  const story = await read("packages/components/src/accessibility.stories.tsx");

  assert.match(story, /dir="ltr"/);
  assert.match(story, /dir="rtl"/);
  assert.match(story, /aria-describedby="accessibility-example-error"/);
  assert.match(story, /invalid/);
  assert.match(story, /width: "100%"/);
  assert.match(story, /maxWidth: "48rem"/);
});

test("Storybook browser hooks verify direction-aware keyboard, semantics, and responsive widths", async () => {
  const runner = await read(".storybook/test-runner.ts");

  assert.match(runner, /getStoryContext/);
  assert.match(runner, /postVisit/);
  assert.match(runner, /ArrowRight/);
  assert.match(runner, /ArrowLeft/);
  assert.match(runner, /aria-selected/);
  assert.match(runner, /aria-describedby/);
  assert.match(runner, /360/);
  assert.match(runner, /768/);
  assert.match(runner, /1440/);
});

test("accessibility guidance documents automated coverage and manual review limits", async () => {
  const docs = await read("docs/standards/ACCESSIBILITY_TESTING.md");

  assert.match(docs, /axe-core/i);
  assert.match(docs, /keyboard/i);
  assert.match(docs, /RTL/i);
  assert.match(docs, /manual/i);
  assert.match(docs, /does not establish full WCAG 2\.2 AA conformance/i);
  assert.match(docs, /governmental endorsement/i);
});
