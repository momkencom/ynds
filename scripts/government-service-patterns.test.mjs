import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("service catalogue is exported and supports labelled search and category filters", async () => {
  const entry = await read("packages/components/src/index.ts");
  const source = await read("packages/components/src/service-catalog.tsx");
  assert.ok(entry.includes('export { ServiceCatalog }'));
  assert.ok(entry.includes('export type { ServiceCatalogProps, GovernmentService }'));
  for (const value of ['aria-labelledby={headingId}', '<h2', 'type="search"', "title", "searchLabel", "categoryLabel", "viewServiceLabel", "onChange", "aria-live", "services.filter"]) {
    assert.ok(source.includes(value), `Missing catalogue behavior: ${value}`);
  }
});

test("service catalogue searches localized content with Unicode normalization", async () => {
  const source = await read("packages/components/src/service-catalog.tsx");
  for (const value of ["normalize(\"NFKC\")", "toLocaleLowerCase", "service.title", "service.description", "service.category", "service.keywords"]) {
    assert.ok(source.includes(value), `Missing searchable field or normalization: ${value}`);
  }
});

test("service detail provides semantic page heading, metadata and named sections", async () => {
  const entry = await read("packages/components/src/index.ts");
  const source = await read("packages/components/src/service-detail.tsx");
  assert.ok(entry.includes('export { ServiceDetail }'));
  assert.ok(entry.includes('export type { ServiceDetailProps, ServiceDetailMetadata, ServiceDetailSection }'));
  for (const value of ["<article", "<h1", "<h2", "<dl", "<dt", "<dd", "aria-labelledby", "sections"]) {
    assert.ok(source.includes(value), `Missing service detail behavior: ${value}`);
  }
});

test("service discovery styles use logical properties and responsive layouts", async () => {
  const css = await read("packages/components/src/components.css");
  for (const value of [".ynds-service-catalog", ".ynds-service-catalog__list", ".ynds-service-detail", ".ynds-service-detail__metadata", "@media"]) {
    assert.ok(css.includes(value), `Missing service pattern style: ${value}`);
  }
  assert.doesNotMatch(css, /(?:margin|padding|inset)-(?:left|right)\s*:/u);
});

test("service discovery guidance documents data authority and localization boundaries", async () => {
  const docs = await read("docs/patterns/GOVERNMENT_SERVICE_DISCOVERY.md");
  assert.ok(docs.includes("authoritative service data"));
  assert.ok(docs.includes("lang"));
  assert.ok(docs.includes("dir"));
  assert.ok(docs.includes("official national endorsement"));
});
