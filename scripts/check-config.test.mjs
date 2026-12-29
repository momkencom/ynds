import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);

test("the root package supports the declared Node.js LTS lines", async () => {
  const pkg = JSON.parse(await readFile(new URL("package.json", root), "utf8"));
  assert.equal(pkg.engines.node, "^22.11.0 || ^24.0.0 || ^26.0.0");
});

test("the pnpm workspace includes application, package, and tooling workspaces", async () => {
  const workspace = await readFile(new URL("pnpm-workspace.yaml", root), "utf8");
  assert.match(workspace, /apps\/\*/);
  assert.match(workspace, /packages\/\*/);
  assert.match(workspace, /tooling\/\*/);
});

test("the shared TypeScript config enforces strict, no-emit compilation", async () => {
  const config = JSON.parse(
    await readFile(new URL("tsconfig.base.json", root), "utf8"),
  );
  assert.equal(config.compilerOptions.strict, true);
  assert.equal(config.compilerOptions.noEmit, true);
  assert.equal(config.compilerOptions.forceConsistentCasingInFileNames, true);
});
