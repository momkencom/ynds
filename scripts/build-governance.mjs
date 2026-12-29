import { copyFile, mkdir, rm } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = resolve(root, "apps/governance/src");
const output = resolve(root, "dist/docs/governance");
const assets = join(output, "assets");

await rm(output, { recursive: true, force: true });
await mkdir(assets, { recursive: true });
await copyFile(join(source, "index.html"), join(output, "index.html"));
for (const file of ["styles.css", "app.mjs", "data.mjs"]) {
  await copyFile(join(source, file), join(assets, file));
}
await copyFile(resolve(root, "packages/tokens/dist/tokens.css"), join(assets, "tokens.css"));
console.log(`Built YNDS governance preview at ${output}`);
