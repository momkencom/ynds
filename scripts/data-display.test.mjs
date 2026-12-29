import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("data display components are exported publicly", async () => {
  const entry = await read("packages/components/src/index.ts");
  for (const name of ["DataTable", "Pagination", "Badge", "EmptyState", "Skeleton", "Statistic"]) {
    assert.ok(entry.includes(`export { ${name} }`), `Missing export: ${name}`);
  }
});

test("data table uses semantic table structure and supports empty content", async () => {
  const source = await read("packages/components/src/data-table.tsx");
  for (const value of ["<table", "<thead", "<tbody", "<th", "<td", "scope=", "emptyLabel", "rowKey"]) {
    assert.ok(source.includes(value), `Missing table behavior: ${value}`);
  }
});

test("pagination exposes navigation semantics, bounded actions, and localized accessible labels", async () => {
  const source = await read("packages/components/src/pagination.tsx");
  for (const value of [
    "<nav", "aria-label", 'aria-current="page"', "currentPage", "totalPages", "onPageChange",
    "previousAriaLabel", "nextAriaLabel", "Number.isFinite",
  ]) {
    assert.ok(source.includes(value), `Missing pagination behavior: ${value}`);
  }
});

test("badge supports semantic variants", async () => {
  const source = await read("packages/components/src/badge.tsx");
  for (const value of ["success", "warning", "danger", "info", "neutral"]) {
    assert.ok(source.includes(value), `Missing badge variant: ${value}`);
  }
});

test("empty state and statistic provide semantic labels", async () => {
  const empty = await read("packages/components/src/empty-state.tsx");
  const statistic = await read("packages/components/src/statistic.tsx");
  assert.ok(empty.includes("<section"));
  assert.ok(empty.includes("heading"));
  assert.ok(statistic.includes("<dt"));
  assert.ok(statistic.includes("<dd"));
});

test("skeleton is hidden from assistive technology and supports reduced motion", async () => {
  const source = await read("packages/components/src/skeleton.tsx");
  const css = await read("packages/components/src/components.css");
  assert.ok(source.includes('aria-hidden="true"'));
  assert.ok(css.includes(".ynds-skeleton"));
  assert.ok(css.includes("prefers-reduced-motion"));
});

test("data display styles use logical layout and responsive overflow", async () => {
  const css = await read("packages/components/src/components.css");
  for (const value of [".ynds-data-table", ".ynds-pagination", ".ynds-badge", ".ynds-empty-state", ".ynds-statistic", "overflow-x: auto"]) {
    assert.ok(css.includes(value), `Missing data display style: ${value}`);
  }
  assert.doesNotMatch(css, /(?:margin|padding|inset)-(?:left|right)\\s*:/u);
});
