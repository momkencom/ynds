import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateChangeset } from "./check-release-compatibility.mjs";

const root = new URL("../", import.meta.url);

async function read(path) {
  return readFile(new URL(path, root), "utf8");
}

async function readJson(path) {
  return JSON.parse(await read(path));
}

test("breaking stable-package changes require a migration section with steps", () => {
  const content = [
    "---",
    '"@ynds/components": major',
    "---",
    "Remove the deprecated property from the component API.",
    "",
  ].join("\n");
  const errors = validateChangeset(content, { "@ynds/components": "1.0.0" });

  assert.equal(errors.length, 1);
  assert.match(errors[0], /migration/i);
});

test("pre-1.0 breaking minor changes require an explicit BREAKING marker and migration", () => {
  const missingMigration = [
    "---",
    '"@ynds/components": minor',
    "---",
    "BREAKING: rename the public size property.",
    "",
  ].join("\n");
  const errorsWithoutMigration = validateChangeset(missingMigration, {
    "@ynds/components": "0.1.0",
  });
  assert.equal(errorsWithoutMigration.length, 1);
  assert.match(errorsWithoutMigration[0], /migration/i);

  const withMigration = [
    "---",
    '"@ynds/components": minor',
    "---",
    "BREAKING: rename the public size property.",
    "",
    "## Migration",
    '- Replace size="small" with density="compact".',
    "",
  ].join("\n");
  assert.deepEqual(
    validateChangeset(withMigration, { "@ynds/components": "0.1.0" }),
    [],
  );
});

test("non-breaking patch changes do not require a migration guide", () => {
  const content = [
    "---",
    '"@ynds/tokens": patch',
    "---",
    "Correct the generated CSS declaration order.",
    "",
  ].join("\n");
  const errors = validateChangeset(content, { "@ynds/tokens": "0.1.0" });

  assert.deepEqual(errors, []);
});

test("changesets must reference known versioned YNDS packages", () => {
  const content = [
    "---",
    '"@ynds/unknown": patch',
    "---",
    "A change for an unknown package.",
    "",
  ].join("\n");
  const errors = validateChangeset(content, { "@ynds/components": "0.1.0" });

  assert.equal(errors.length, 1);
  assert.match(errors[0], /unknown package/i);
});

test("malformed changeset frontmatter is rejected", () => {
  const errors = validateChangeset(
    "This file has no changeset frontmatter.\n",
    { "@ynds/components": "0.1.0" },
  );

  assert.equal(errors.length, 1);
  assert.match(errors[0], /frontmatter/i);
});

test("the compatibility policy defines supported LTS lines and deprecation windows", async () => {
  const docs = await read("docs/standards/PACKAGE_COMPATIBILITY_AND_DEPRECATION.md");

  assert.match(docs, /Node\.js 22/i);
  assert.match(docs, /Node\.js 24/i);
  assert.match(docs, /Node\.js 26/i);
  assert.match(docs, /two minor releases/i);
  assert.match(docs, /90 days/i);
  assert.match(docs, /Arabic/i);
  assert.match(docs, /English/i);
  assert.match(docs, /Chromium/i);
  assert.match(docs, /React/i);
  assert.match(docs, /governmental endorsement/i);
});

test("CI tests each supported Node LTS line and enforces the compatibility gate", async () => {
  const workflow = await read(".github/workflows/ci.yml");
  const manifest = await readJson("package.json");

  assert.equal(manifest.engines.node, "^22.11.0 || ^24.0.0 || ^26.0.0");
  assert.match(workflow, /node-version:\s*\[22\.11\.0,\s*24,\s*26\]/);
  assert.match(workflow, /pnpm run check:compatibility/);
});
