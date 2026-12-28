import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("component package exports button, input, textarea, and field error", async () => {
  const entry = await read("packages/components/src/index.ts");
  for (const name of ["Button", "Input", "Textarea", "FieldError"]) {
    assert.ok(entry.includes(`export { ${name} }`), `Missing export: ${name}`);
  }
});

test("button preserves native semantics and exposes variants, sizes, and loading state", async () => {
  const source = await read("packages/components/src/button.tsx");
  for (const value of ['type = "button"', '"primary"', '"secondary"', '"outline"', '"ghost"', '"danger"', '"sm"', '"md"', '"lg"', "aria-busy", "disabled={disabled || loading}"]) {
    assert.ok(source.includes(value), `Missing button behavior: ${value}`);
  }
  assert.ok(source.includes("forwardRef"));
});

test("input and textarea expose invalid semantics and forward native attributes and refs", async () => {
  for (const path of ["packages/components/src/input.tsx", "packages/components/src/textarea.tsx"]) {
    const source = await read(path);
    assert.ok(source.includes("forwardRef"));
    assert.ok(source.includes("aria-invalid"));
    assert.ok(source.includes("...props"));
    assert.ok(source.includes("invalid"));
  }
});

test("validation message is programmatically exposed as an alert", async () => {
  const source = await read("packages/components/src/field-error.tsx");
  assert.ok(source.includes('role="alert"'));
});

test("control styles provide visible focus, logical layout, disabled and reduced-motion states", async () => {
  const css = await read("packages/components/src/components.css");
  for (const value of [":focus-visible", "padding-inline", "text-align: start", ":disabled", "prefers-reduced-motion", "aria-invalid"]) {
    assert.ok(css.includes(value), `Missing control style: ${value}`);
  }
  assert.doesNotMatch(css, /(?:margin|padding|inset)-(?:left|right)\s*:/u);
});
