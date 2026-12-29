import { readdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const defaultPackagesRoot = join(repositoryRoot, "packages");

export async function findPublishablePackages(packagesRoot = defaultPackagesRoot) {
  const entries = await readdir(packagesRoot, { withFileTypes: true });
  const publishable = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    let manifest;
    try {
      manifest = JSON.parse(
        await readFile(join(packagesRoot, entry.name, "package.json"), "utf8"),
      );
    } catch (error) {
      if (error?.code === "ENOENT") continue;
      throw error;
    }

    if (
      typeof manifest.name === "string" &&
      manifest.name.startsWith("@ynds/") &&
      manifest.private === false &&
      typeof manifest.version === "string"
    ) {
      publishable.push({
        name: manifest.name,
        version: manifest.version,
      });
    }
  }

  return publishable.sort((left, right) => left.name.localeCompare(right.name));
}

export async function assertPublishablePackages(packagesRoot = defaultPackagesRoot) {
  const publishable = await findPublishablePackages(packagesRoot);
  if (publishable.length === 0) {
    throw new Error(
      "Publishing blocked: no public @ynds/ packages are explicitly marked private: false.",
    );
  }
  return publishable;
}

async function main() {
  const packages = await assertPublishablePackages();
  process.stdout.write(
    `Eligible YNDS packages: ${packages.map(({ name, version }) => `${name}@${version}`).join(", ")}\n`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
