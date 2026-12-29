import { cp, mkdir, readFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));
export async function copyThemePlayground({ rootDir = repositoryRoot, outDir = resolve(rootDir, "dist/docs") } = {}) {
  const source = join(rootDir, "apps/theme-playground");
  const contractPath = join(rootDir, "packages/tokens/src/theme-contract.json");
  const contract = JSON.parse(await readFile(contractPath, "utf8"));
  if (!Array.isArray(contract.slots) || contract.contractVersion !== "1.0.0") throw new TypeError("Unsupported YNDS theme contract.");
  const target = join(outDir, "theme-playground");
  await mkdir(target, { recursive: true });
  await cp(source, target, { recursive: true, force: true });
  await cp(contractPath, join(target, "theme-contract.json"));
  return { outputDir: target, slotCount: contract.slots.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await copyThemePlayground();
  process.stdout.write(`Copied YNDS theme playground (${result.slotCount} slots) -> ${result.outputDir}\n`);
}
