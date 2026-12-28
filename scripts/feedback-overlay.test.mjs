import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("feedback and overlay components are exported publicly", async () => {
  const entry = await read("packages/components/src/index.ts");
  for (const name of ["Alert", "Toast", "Dialog", "Drawer", "Tooltip", "ConfirmDialog"]) {
    assert.ok(entry.includes(`export { ${name} }`), `Missing export: ${name}`);
  }
});

test("alert exposes status or alert live semantics and variants", async () => {
  const source = await read("packages/components/src/alert.tsx");
  assert.ok(source.includes("role={role}"));
  assert.ok(source.includes('"status"'));
  assert.ok(source.includes('"alert"'));
  assert.ok(source.includes("variant"));
});

test("toast provides a live region and only auto-dismisses when explicitly configured", async () => {
  const source = await read("packages/components/src/toast.tsx");
  assert.ok(source.includes('assertive ? "alert" : "status"'));
  assert.ok(source.includes("aria-live"));
  assert.ok(source.includes("duration"));
  assert.ok(source.includes("if (!duration || duration <= 0 || !onDismiss) return"));
});

test("dialog uses the native dialog element and synchronizes its modal lifecycle", async () => {
  const source = await read("packages/components/src/dialog.tsx");
  assert.ok(source.includes("<dialog"));
  assert.ok(source.includes("showModal"));
  assert.ok(source.includes("onCancel"));
  assert.ok(source.includes("onClose"));
});

test("drawer reuses the native modal dialog with a labelled heading", async () => {
  const source = await read("packages/components/src/drawer.tsx");
  assert.ok(source.includes("<Dialog"));
  assert.ok(source.includes('aria-modal="true"'));
  assert.ok(source.includes("aria-labelledby"));
});

test("tooltip is keyboard focusable and connects its description", async () => {
  const source = await read("packages/components/src/tooltip.tsx");
  assert.ok(source.includes("useId"));
  assert.ok(source.includes('role="tooltip"'));
  assert.ok(source.includes("aria-describedby"));
  assert.ok(source.includes("tabIndex={0}"));
});

test("confirmation dialog provides explicit confirm and cancel actions", async () => {
  const source = await read("packages/components/src/confirm-dialog.tsx");
  assert.ok(source.includes("onConfirm"));
  assert.ok(source.includes("onCancel"));
  assert.ok(source.includes("Confirm"));
  assert.ok(source.includes("Cancel"));
});

test("feedback and overlay styles include logical layout, focus, and reduced-motion support", async () => {
  const css = await read("packages/components/src/components.css");
  for (const value of [".ynds-alert", ".ynds-toast", ".ynds-dialog", ".ynds-drawer", ".ynds-tooltip", ":focus-visible", "prefers-reduced-motion"]) {
    assert.ok(css.includes(value), `Missing feedback/overlay style: ${value}`);
  }
  assert.doesNotMatch(css, /(?:margin|padding|inset)-(?:left|right)\s*:/u);
});
