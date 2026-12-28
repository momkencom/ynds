import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const tsconfig = JSON.parse(
  await readFile(new URL("../tsconfig.base.json", import.meta.url), "utf8"),
);
const options = tsconfig.compilerOptions ?? {};

assert.equal(options.strict, true, "TypeScript strict mode must stay enabled");
assert.equal(options.noEmit, true, "The shared TypeScript config must not emit files");
assert.equal(
  options.moduleResolution,
  "Bundler",
  'Shared module resolution must use "Bundler"',
);
assert.equal(options.forceConsistentCasingInFileNames, true);
assert.equal(options.verbatimModuleSyntax, true);

console.log("Shared TypeScript configuration is valid.");
