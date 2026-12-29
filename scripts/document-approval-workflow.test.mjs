import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("document review, approval workflow and activity log are exported", async () => {
  const entry = await read("packages/components/src/index.ts");
  for (const name of ["DocumentReviewList", "ApprovalWorkflow", "ActivityLog"]) {
    assert.ok(entry.includes(`export { ${name} }`), `Missing export: ${name}`);
  }
});

test("document review supports explicit status labels and metadata", async () => {
  const source = await read("packages/components/src/document-review-list.tsx");
  for (const value of ['"missing" | "submitted" | "reviewing" | "accepted" | "rejected"', "documents.map", "statusLabel", "filename", "<time", "action"]) {
    assert.ok(source.includes(value), `Missing document review behavior: ${value}`);
  }
});

test("approval workflow exposes ordered approval states and current step semantics", async () => {
  const source = await read("packages/components/src/approval-workflow.tsx");
  for (const value of ['"approved" | "current" | "pending" | "returned" | "rejected"', "<ol", "aria-current", "currentStepId", "statusLabel", "dateTime"]) {
    assert.ok(source.includes(value), `Missing approval workflow behavior: ${value}`);
  }
});

test("activity log provides semantic actor, action and timestamp history", async () => {
  const source = await read("packages/components/src/activity-log.tsx");
  for (const value of ["<ol", "<li", "entry.actor", "entry.action", "<time", "dateTime"]) {
    assert.ok(source.includes(value), `Missing activity log behavior: ${value}`);
  }
});

test("workflow patterns use responsive logical styles and document governance boundaries", async () => {
  const css = await read("packages/components/src/components.css");
  for (const value of [".ynds-document-review", ".ynds-approval-workflow", ".ynds-activity-log", "@media"]) {
    assert.ok(css.includes(value), `Missing workflow style: ${value}`);
  }
  assert.doesNotMatch(css, /(?:margin|padding|inset)-(?:left|right)\s*:/u);
  const docs = await read("docs/patterns/DOCUMENT_APPROVAL_WORKFLOW.md");
  assert.ok(docs.includes("authoritative"));
  assert.ok(docs.includes("official endorsement"));
  assert.ok(docs.includes("lang"));
  assert.ok(docs.includes("dir"));
});
