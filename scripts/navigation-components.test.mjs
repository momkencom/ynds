import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("navigation components are exported publicly", async () => {
  const entry = await read("packages/components/src/index.ts");
  for (const name of ["Header", "Footer", "Sidebar", "Breadcrumb", "Tabs", "MobileNavigation"]) {
    assert.ok(entry.includes(`export { ${name} }`), `Missing export: ${name}`);
  }
});

test("header and footer use their native landmarks", async () => {
  const header = await read("packages/components/src/header.tsx");
  const footer = await read("packages/components/src/footer.tsx");
  assert.ok(header.includes("<header"));
  assert.ok(footer.includes("<footer"));
});

test("sidebar and mobile navigation expose labelled navigation landmarks", async () => {
  for (const path of ["packages/components/src/sidebar.tsx", "packages/components/src/mobile-navigation.tsx"]) {
    const source = await read(path);
    assert.ok(source.includes("<nav"));
    assert.ok(source.includes("aria-label"));
  }
});

test("breadcrumb exposes navigation and current-page semantics", async () => {
  const source = await read("packages/components/src/breadcrumb.tsx");
  assert.ok(source.includes("<nav"));
  assert.ok(source.includes('aria-current={current ? "page" : undefined}'));
  assert.ok(source.includes("<ol"));
});

test("tabs support tablist, tab, tabpanel and direction-aware keyboard navigation", async () => {
  const source = await read("packages/components/src/tabs.tsx");
  for (const value of ['role="tablist"', 'role="tab"', 'role="tabpanel"', "ArrowRight", "ArrowLeft", "Home", "End", "dir"]) {
    assert.ok(source.includes(value), `Missing tabs behavior: ${value}`);
  }
});

test("navigation styles use logical layout and responsive breakpoints", async () => {
  const css = await read("packages/components/src/components.css");
  for (const value of [".ynds-header", ".ynds-footer", ".ynds-sidebar", ".ynds-breadcrumb", ".ynds-tabs", ".ynds-mobile-navigation", "@media"]) {
    assert.ok(css.includes(value), `Missing navigation style: ${value}`);
  }
  assert.doesNotMatch(css, /(?:margin|padding|inset)-(?:left|right)\s*:/u);
});
