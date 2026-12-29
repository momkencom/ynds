import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("theme contract is provisional, versioned, and has a distinct input namespace", async () => {
  const contract = JSON.parse(await read("packages/tokens/src/theme-contract.json"));
  assert.equal(contract.status, "provisional");
  assert.match(contract.contractVersion, /^\d+\.\d+\.\d+$/u);
  assert.equal(contract.themeScopeClass, "ynds-theme");
  assert.equal(contract.themePropertyPrefix, "--ynds-theme-");
  assert.ok(contract.protectedCorePropertyPrefixes.includes("--ynds-spacing-"));
  assert.ok(contract.protectedCorePropertyPrefixes.includes("--ynds-typography-"));
});

test("theme slots are unique, typed, required, and contain no unapproved values", async () => {
  const contract = JSON.parse(await read("packages/tokens/src/theme-contract.json"));
  const names = contract.slots.map((slot) => slot.name);
  const properties = contract.slots.map((slot) => slot.property);
  assert.equal(new Set(names).size, names.length);
  assert.equal(new Set(properties).size, properties.length);
  for (const slot of contract.slots) {
    assert.ok(slot.required);
    assert.ok(slot.property.startsWith(contract.themePropertyPrefix));
    assert.ok(["color", "font-family", "dimension"].includes(slot.type));
    assert.ok(slot.purpose);
    assert.equal(Object.hasOwn(slot, "value"), false);
  }
});

test("theme adapter maps every registered slot and scopes outputs to the theme boundary", async () => {
  const contract = JSON.parse(await read("packages/tokens/src/theme-contract.json"));
  const css = await read("packages/tokens/src/theme.css");
  assert.ok(css.includes(".ynds-theme {"));
  for (const slot of contract.slots) {
    assert.ok(css.includes(`var(${slot.property}`), `Unmapped theme slot: ${slot.property}`);
  }
});

test("theme documentation distinguishes provisional inputs from protected core tokens", async () => {
  const docs = await read("docs/standards/THEME_CONTRACT.md");
  assert.ok(docs.includes("no national identity values are approved"));
  assert.ok(docs.includes("--ynds-theme-*"));
  assert.ok(docs.includes("protected"));
  assert.ok(docs.includes("official"));
  assert.ok(docs.includes("lang"));
  assert.ok(docs.includes("dir"));
});
