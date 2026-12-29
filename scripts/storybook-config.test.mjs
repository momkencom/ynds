import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));

async function read(path) {
  return readFile(join(root, path), "utf8");
}

test("Storybook uses the pinned React Vite framework and accessibility addons", async () => {
  const pkg = JSON.parse(await read(".storybook/package.json"));
  const main = await read(".storybook/main.ts");
  assert.equal(pkg.devDependencies.storybook, "9.1.19");
  assert.equal(pkg.devDependencies["@storybook/react-vite"], "9.1.19");
  assert.equal(pkg.devDependencies["@storybook/addon-a11y"], "9.1.19");
  assert.equal(pkg.devDependencies["@storybook/addon-themes"], "9.1.19");
  assert.equal(pkg.devDependencies["@storybook/test-runner"], "0.23.0");
  assert.ok(main.includes("@storybook/react-vite"));
  assert.ok(main.includes("@storybook/addon-a11y"));
  assert.ok(main.includes("@storybook/addon-themes"));
  assert.ok(main.includes("**/*.stories."));
  assert.ok(main.includes("STORYBOOK_BASE"));
});

test("Storybook preview exposes RTL/LTR, theme, responsive viewports, and axe checks", async () => {
  const preview = await read(".storybook/preview.tsx");
  const themeCss = await read(".storybook/preview.css");
  const runner = await read(".storybook/test-runner.ts");
  assert.ok(preview.includes('direction: "rtl"'));
  assert.ok(preview.includes('value: "rtl"'));
  assert.ok(preview.includes('value: "ltr"'));
  assert.ok(preview.includes("withThemeByClassName"));
  assert.ok(preview.includes("INITIAL_VIEWPORTS"));
  assert.ok(preview.includes('width: "360px"'));
  assert.ok(preview.includes('width: "768px"'));
  assert.ok(preview.includes('width: "1440px"'));
  assert.ok(preview.includes('test: "error"'));
  assert.ok(themeCss.includes("ynds-storybook-dark"));
  assert.match(themeCss, /not\s+\*?\s*approved national/u);
  assert.ok(runner.includes('reducedMotion: "reduce"'));
});

test("component and government pattern stories are present", async () => {
  const sourceDir = join(root, "packages/components/src");
  const stories = (await readdir(sourceDir)).filter((name) => name.endsWith(".stories.tsx"));
  assert.ok(stories.length >= 9, `Expected at least 9 story files, found ${stories.length}`);
  for (const name of ["button.stories.tsx", "input.stories.tsx", "textarea.stories.tsx", "service-catalog.stories.tsx", "application-tracking.stories.tsx", "workflows.stories.tsx"]) {
    assert.ok(stories.includes(name), `Missing story file: ${name}`);
  }
});
