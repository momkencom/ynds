import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = new URL("../", import.meta.url);
const SOURCE = new URL("../packages/tokens/src/tokens.json", import.meta.url);
const CSS_OUTPUT = new URL("../packages/tokens/dist/tokens.css", import.meta.url);
const TS_OUTPUT = new URL("../packages/tokens/dist/tokens.ts", import.meta.url);

const SUPPORTED_TYPES = new Set(["dimension", "number"]);
const DIMENSION_UNITS = new Set(["px", "rem", "em", "%", "vh", "vw"]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isToken(value) {
  return isRecord(value) && Object.hasOwn(value, "$value");
}

function assertValidName(name, path) {
  assert.equal(typeof name, "string", `Invalid group or token name at "${path}"`);
  assert.ok(name.length > 0, `Empty group or token name at "${path}"`);
  assert.ok(!name.startsWith("$"), `Names must not start with "$": ${path}`);
  assert.ok(!/[{}.]/u.test(name), `Invalid character in DTCG name: ${path}`);
}

function walk(node, prefix = [], inheritedType = undefined, result = []) {
  assert.ok(isRecord(node), `Expected a DTCG group at "${prefix.join(".") || "<root>"}"`);
  assert.ok(!Object.hasOwn(node, "$value"), `Root/group cannot contain $value: ${prefix.join(".")}`);

  const groupType = node.$type ?? inheritedType;
  if (groupType !== undefined) {
    assert.ok(SUPPORTED_TYPES.has(groupType), `Unsupported inherited token type "${groupType}" at "${prefix.join(".")}"`);
  }

  for (const [name, child] of Object.entries(node)) {
    if (name.startsWith("$")) {
      assert.ok(["$type", "$description", "$deprecated", "$extensions"].includes(name), `Unsupported DTCG group property "${name}"`);
      continue;
    }
    assertValidName(name, [...prefix, name].join("."));
    const path = [...prefix, name];

    if (isToken(child)) {
      const type = child.$type ?? groupType;
      assert.ok(type, `Token "${path.join(".")}" has no $type and no inherited group type`);
      assert.ok(SUPPORTED_TYPES.has(type), `Unsupported token type "${type}" at "${path.join(".")}"`);
      assert.ok(!Object.hasOwn(child, "$description") || typeof child.$description === "string", `Invalid $description at "${path.join(".")}"`);
      assert.ok(!Object.hasOwn(child, "$deprecated") || typeof child.$deprecated === "boolean" || typeof child.$deprecated === "string", `Invalid $deprecated at "${path.join(".")}"`);
      const value = child.$value;
      if (typeof value === "string" && /^\{[^{}]+\}$/u.test(value)) {
        result.push({ name: path.join("."), type, value, description: child.$description ?? "" });
        continue;
      }
      if (type === "dimension") {
        assert.ok(isRecord(value), `Dimension token "${path.join(".")}" must use an object value`);
        assert.ok(typeof value.value === "number" && Number.isFinite(value.value), `Dimension token "${path.join(".")}" must have a finite numeric value`);
        assert.ok(DIMENSION_UNITS.has(value.unit), `Unsupported dimension unit at "${path.join(".")}"`);
      } else {
        assert.ok(typeof value === "number" && Number.isFinite(value), `Number token "${path.join(".")}" must have a finite numeric value`);
      }
      result.push({ name: path.join("."), type, value, description: child.$description ?? "" });
    } else {
      assert.ok(isRecord(child), `Invalid token group at "${path.join(".")}"`);
      walk(child, path, groupType, result);
    }
  }
  return result;
}

export function flattenTokens(source) {
  const tokens = walk(source);
  const byName = new Map(tokens.map((token) => [token.name, token]));
  const resolved = new Map();
  const resolving = new Set();

  function resolve(token) {
    if (resolved.has(token.name)) return resolved.get(token.name);
    assert.ok(!resolving.has(token.name), `Circular token alias detected at "${token.name}"`);
    resolving.add(token.name);
    let value = token.value;

    if (typeof value === "string" && /^\{[^{}]+\}$/u.test(value)) {
      const reference = value.slice(1, -1);
      const target = byName.get(reference);
      assert.ok(target, `Unknown token alias "${reference}" referenced by "${token.name}"`);
      assert.equal(target.type, token.type, `Token alias type mismatch: "${token.name}" -> "${reference}"`);
      value = resolve(target);
    } else if (token.type === "dimension") {
      value = `${value.value}${value.unit}`;
    }

    resolving.delete(token.name);
    resolved.set(token.name, value);
    return value;
  }

  return tokens.map((token) => ({ ...token, resolvedValue: resolve(token) }));
}

export function renderCss(tokens) {
  const lines = [
    "/* Generated from packages/tokens/src/tokens.json. Do not edit by hand. */",
    ":root {",
    ...tokens.map(({ name, resolvedValue }) => `  --ynds-${name.replaceAll(".", "-")}: ${resolvedValue};`),
    "}",
    "",
  ];
  return lines.join("\n");
}

export function renderTypeScript(tokens) {
  const entries = tokens.map(({ name, resolvedValue }) => `  ${JSON.stringify(name)}: ${JSON.stringify(resolvedValue)},`);
  return [
    "/* Generated from packages/tokens/src/tokens.json. Do not edit by hand. */",
    "export const tokens = {",
    ...entries,
    "} as const;",
    "",
    "export type TokenName = keyof typeof tokens;",
    "export type TokenValue = (typeof tokens)[TokenName];",
    "",
  ].join("\n");
}

export async function buildTokenArtifacts({ check = false } = {}) {
  const source = JSON.parse(await readFile(SOURCE, "utf8"));
  const tokens = flattenTokens(source);
  const outputs = [
    [CSS_OUTPUT, renderCss(tokens)],
    [TS_OUTPUT, renderTypeScript(tokens)],
  ];

  for (const [url, content] of outputs) {
    if (check) {
      const current = await readFile(url, "utf8").catch(() => null);
      assert.equal(current, content, `Generated token artifact is stale: ${url.pathname}`);
    } else {
      await mkdir(dirname(fileURLToPath(url)), { recursive: true });
      await writeFile(url, content, "utf8");
    }
  }
  return tokens;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes("--check");
  const tokens = await buildTokenArtifacts({ check });
  console.log(`${check ? "Verified" : "Generated"} ${tokens.length} YNDS design tokens.`);
}
