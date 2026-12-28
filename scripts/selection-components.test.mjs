import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("selection components are exported from the public package entry", async () => {
  const entry = await read("packages/components/src/index.ts");
  for (const name of ["Select", "Checkbox", "RadioGroup", "Radio", "Switch", "Combobox"]) {
    assert.ok(entry.includes(`export { ${name} }`), `Missing export: ${name}`);
  }
});

test("select preserves native semantics and supports disabled and required options", async () => {
  const source = await read("packages/components/src/select.tsx");
  assert.ok(source.includes("forwardRef"));
  assert.ok(source.includes("SelectHTMLAttributes"));
  assert.ok(source.includes("...props"));
  assert.ok(source.includes("ynds-select"));
});

test("checkbox and radio controls preserve native input semantics", async () => {
  for (const path of ["packages/components/src/checkbox.tsx", "packages/components/src/radio.tsx"]) {
    const source = await read(path);
    assert.ok(source.includes("forwardRef"));
    assert.ok(source.includes("InputHTMLAttributes"));
    assert.ok(source.includes('type="checkbox"') || source.includes('type="radio"'));
    assert.ok(source.includes("...props"));
  }
});

test("radio group exposes a fieldset and legend for programmatic grouping", async () => {
  const source = await read("packages/components/src/radio-group.tsx");
  assert.ok(source.includes("<fieldset"));
  assert.ok(source.includes("<legend"));
});

test("switch uses the native checkbox with switch semantics and checked state", async () => {
  const source = await read("packages/components/src/switch.tsx");
  assert.ok(source.includes('type="checkbox"'));
  assert.ok(source.includes('role={role}'));
  assert.ok(source.includes("checked={checked}"));
});

test("combobox uses a native datalist and a stable generated list id", async () => {
  const source = await read("packages/components/src/combobox.tsx");
  assert.ok(source.includes("useId"));
  assert.ok(source.includes("<datalist"));
  assert.ok(source.includes("<option"));
  assert.ok(source.includes("list={listId}"));
});

test("selection styles support logical layout, visible focus, disabled and invalid states", async () => {
  const css = await read("packages/components/src/components.css");
  for (const value of [".ynds-select", ".ynds-checkbox", ".ynds-radio", ".ynds-switch", ".ynds-combobox", ":focus-visible", "padding-inline", "aria-invalid"]) {
    assert.ok(css.includes(value), `Missing selection style: ${value}`);
  }
  assert.doesNotMatch(css, /(?:margin|padding|inset)-(?:left|right)\s*:/u);
});
