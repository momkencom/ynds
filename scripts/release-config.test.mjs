import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertPublishablePackages } from "./check-publishable-packages.mjs";

const root = new URL("../", import.meta.url);

async function read(path) {
  return readFile(new URL(path, root), "utf8");
}

async function readJson(path) {
  return JSON.parse(await read(path));
}

test("every reusable YNDS package has a versioned private workspace manifest", async () => {
  const expected = [
    ["@ynds/components", "packages/components/package.json"],
    ["@ynds/tokens", "packages/tokens/package.json"],
    ["@ynds/rtl", "packages/rtl/package.json"],
    ["@ynds/typography", "packages/typography/package.json"],
  ];

  for (const [name, path] of expected) {
    const manifest = await readJson(path);
    assert.equal(manifest.name, name);
    assert.equal(manifest.version, "0.1.0");
    assert.equal(manifest.private, true);
  }
});

test("Changesets versions private packages without tagging them", async () => {
  const config = await readJson(".changeset/config.json");

  assert.equal(config.baseBranch, "main");
  assert.equal(config.access, "restricted");
  assert.deepEqual(config.privatePackages, { version: true, tag: false });
  assert.equal(config.updateInternalDependencies, "patch");
});

test("root scripts expose the complete Changesets lifecycle", async () => {
  const manifest = await readJson("package.json");

  assert.match(manifest.devDependencies["@changesets/cli"], /^\^?3\./);
  assert.equal(manifest.scripts["release:status"], "changeset status --since origin/main");
  assert.equal(manifest.scripts["release:version"], "changeset version");
  assert.equal(manifest.scripts["release:pre:enter"], "changeset pre enter");
  assert.equal(manifest.scripts["release:pre:exit"], "changeset pre exit");
  assert.equal(
    manifest.scripts["release:publish"],
    "node scripts/check-publishable-packages.mjs && changeset publish",
  );
});

test("version automation creates a PR and does not publish or tag automatically", async () => {
  const workflow = await read(".github/workflows/version-packages.yml");

  assert.ok(workflow.includes("if: ${{ vars.YNDS_ENABLE_VERSION_PR_AUTOMATION == 'true' }}"));
  assert.ok(workflow.includes("secrets.YNDS_RELEASE_PR_TOKEN || secrets.GITHUB_TOKEN"));
  assert.match(workflow, /changesets\/action@v2/);
  assert.match(workflow, /version-script:\s*pnpm release:version/);
  assert.match(workflow, /pull-requests:\s*write/);
  assert.doesNotMatch(workflow, /publish-script:/);
  assert.match(workflow, /create-github-releases:\s*false/);
  assert.match(workflow, /push-git-tags:\s*false/);
});

test("publishing requires an explicit manual confirmation and protected environment", async () => {
  const workflow = await read(".github/workflows/publish.yml");

  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /confirm_release:/);
  assert.match(workflow, /default:\s*false/);
  assert.match(workflow, /environment:\s*npm-production/);
  assert.match(workflow, /id-token:\s*write/);
  assert.match(workflow, /release:publish/);
});

test("CI validates changesets against the remote main ref with full git history", async () => {
  const workflow = await read(".github/workflows/ci.yml");
  const manifest = await readJson("package.json");

  assert.match(workflow, /fetch-depth:\s*0/);
  assert.match(workflow, /pnpm release:status/);
  assert.equal(manifest.scripts["release:status"], "changeset status --since origin/main");
});

test("release guard blocks a workspace containing only private packages", async () => {
  const directory = await mkdtemp(join(tmpdir(), "ynds-private-release-"));
  try {
    await mkdir(join(directory, "tokens"), { recursive: true });
    await writeFile(
      join(directory, "tokens", "package.json"),
      JSON.stringify({ name: "@ynds/tokens", version: "0.1.0", private: true }),
    );

    await assert.rejects(
      () => assertPublishablePackages(directory),
      /no public @ynds\/ packages/i,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("release guard allows only explicitly public YNDS packages", async () => {
  const directory = await mkdtemp(join(tmpdir(), "ynds-public-release-"));
  try {
    await mkdir(join(directory, "tokens"), { recursive: true });
    await writeFile(
      join(directory, "tokens", "package.json"),
      JSON.stringify({ name: "@ynds/tokens", version: "0.1.0", private: false }),
    );
    await mkdir(join(directory, "internal"), { recursive: true });
    await writeFile(
      join(directory, "internal", "package.json"),
      JSON.stringify({ name: "@ynds/internal", version: "0.1.0", private: true }),
    );

    const publishable = await assertPublishablePackages(directory);
    assert.deepEqual(publishable.map((item) => item.name), ["@ynds/tokens"]);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("release documentation defines prereleases, publishing controls, and governance limits", async () => {
  const docs = await read("docs/standards/RELEASES_AND_VERSIONING.md");

  assert.match(docs, /changesets/i);
  assert.match(docs, /prerelease/i);
  assert.match(docs, /npm-production/);
  assert.match(docs, /trusted publishing/i);
  assert.match(docs, /private/i);
  assert.match(docs, /governmental endorsement/i);
});
