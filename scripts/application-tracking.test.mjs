import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("application tracking is exported with typed status steps", async () => {
  const entry = await read("packages/components/src/index.ts");
  const source = await read("packages/components/src/application-tracking.tsx");
  assert.ok(entry.includes('export { ApplicationTracking }'));
  assert.ok(entry.includes('export type { ApplicationTrackingProps, ApplicationTrackingStep, ApplicationStepState }'));
  for (const value of ['"completed" | "current" | "upcoming" | "attention"', "referenceNumber", "currentStatus", "currentStepId", "steps.map"]) {
    assert.ok(source.includes(value), `Missing application tracking contract: ${value}`);
  }
});

test("application tracking exposes accessible progress and status semantics", async () => {
  const source = await read("packages/components/src/application-tracking.tsx");
  for (const value of ["<ol", "<li", '? "step"', 'aria-live="polite"', "<h3", "<time", "<bdi"]) {
    assert.ok(source.includes(value), `Missing accessible progress behavior: ${value}`);
  }
});

test("application tracking styles support RTL logical flow and responsive layouts", async () => {
  const css = await read("packages/components/src/components.css");
  for (const value of [".ynds-application-tracking", ".ynds-application-tracking__timeline", ".ynds-application-tracking__step--current", "@media"]) {
    assert.ok(css.includes(value), `Missing application tracking style: ${value}`);
  }
  assert.doesNotMatch(css, /(?:margin|padding|inset)-(?:left|right)\s*:/u);
});

test("application tracking documentation defines authoritative status boundaries", async () => {
  const docs = await read("docs/patterns/APPLICATION_TRACKING.md");
  assert.ok(docs.includes("authoritative application state"));
  assert.ok(docs.includes("dateTime"));
  assert.ok(docs.includes("official endorsement"));
});
