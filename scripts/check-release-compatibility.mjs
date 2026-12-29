import { readdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const defaultPackagesRoot = join(repositoryRoot, "packages");
const defaultChangesetsRoot = join(repositoryRoot, ".changeset");

function parseChangeset(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return null;

  const entries = [];
  for (const line of match[1].split(/\r?\n/)) {
    const entry = line.match(/^\s*["']?(@ynds\/[A-Za-z0-9._-]+)["']?\s*:\s*(major|minor|patch)\s*$/);
    if (entry) entries.push({ name: entry[1], bump: entry[2] });
  }

  return { entries, body: match[2] };
}

function hasMigrationSteps(body) {
  const heading = /^##\s+Migration(?:\s+guide)?\s*$/im.exec(body);
  if (!heading) return false;

  const sectionStart = heading.index + heading[0].length;
  const remaining = body.slice(sectionStart);
  const nextHeading = /^##\s+/m.exec(remaining);
  const section = nextHeading ? remaining.slice(0, nextHeading.index) : remaining;
  return /^\s*-\s+\S/m.test(section);
}

export function validateChangeset(content, packageVersions) {
  const errors = [];
  const parsed = parseChangeset(content);

  if (!parsed) {
    return ["Changeset is missing valid YAML frontmatter."];
  }
  if (parsed.entries.length === 0) {
    return ["Changeset must declare at least one versioned @ynds/* package."];
  }

  const seen = new Set();
  for (const { name, bump } of parsed.entries) {
    if (seen.has(name)) {
      errors.push(`Changeset declares ${name} more than once.`);
      continue;
    }
    seen.add(name);

    const version = packageVersions[name];
    if (!version) {
      errors.push(`Changeset references unknown package ${name}.`);
      continue;
    }

    const versionMatch = String(version).match(/^(\d+)\.(\d+)\.(\d+)/);
    if (!versionMatch) {
      errors.push(`Package ${name} has an invalid current version: ${version}.`);
      continue;
    }

    const currentMajor = Number(versionMatch[1]);
    const isPreOneBreaking =
      currentMajor === 0 &&
      bump === "minor" &&
      /\bBREAKING(?: CHANGE)?\s*:/i.test(parsed.body);
    const isBreaking = bump === "major" || isPreOneBreaking;

    if (isBreaking && !hasMigrationSteps(parsed.body)) {
      errors.push(
        `Breaking change for ${name} requires a "## Migration" section with at least one actionable bullet.`,
      );
    }
  }

  return errors;
}

export async function runCompatibilityCheck({
  packagesRoot = defaultPackagesRoot,
  changesetsRoot = defaultChangesetsRoot,
} = {}) {
  const packageEntries = await readdir(packagesRoot, { withFileTypes: true });
  const packageVersions = {};

  for (const entry of packageEntries) {
    if (!entry.isDirectory()) continue;
    try {
      const manifest = JSON.parse(
        await readFile(join(packagesRoot, entry.name, "package.json"), "utf8"),
      );
      if (typeof manifest.name === "string" && manifest.name.startsWith("@ynds/")) {
        packageVersions[manifest.name] = manifest.version;
      }
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }

  const changesetFiles = (await readdir(changesetsRoot, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && entry.name !== "README.md")
    .map((entry) => entry.name)
    .sort();

  const failures = [];
  for (const file of changesetFiles) {
    const content = await readFile(join(changesetsRoot, file), "utf8");
    for (const error of validateChangeset(content, packageVersions)) {
      failures.push(`${file}: ${error}`);
    }
  }

  if (failures.length > 0) {
    return { checked: changesetFiles.length, failures };
  }
  return { checked: changesetFiles.length, failures: [] };
}

async function main() {
  const result = await runCompatibilityCheck();
  if (result.failures.length > 0) {
    process.stderr.write(`Compatibility policy failed:\n- ${result.failures.join("\n- ")}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write(
    `Compatibility policy passed for ${result.checked} changeset file(s).\n`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
