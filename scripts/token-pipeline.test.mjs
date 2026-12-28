import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  flattenTokens,
  renderCss,
  renderTypeScript,
} from "./token-pipeline.mjs";

test("flattens the committed DTCG source and preserves inherited types", async () => {
  const source = JSON.parse(
    await readFile(new URL("../packages/tokens/src/tokens.json", import.meta.url), "utf8"),
  );
  const tokens = flattenTokens(source);
  const byName = new Map(tokens.map((token) => [token.name, token]));

  assert.ok(tokens.length >= 30);
  assert.equal(byName.get("spacing.4").type, "dimension");
  assert.equal(byName.get("spacing.4").resolvedValue, "16px");
  assert.equal(byName.get("layout.grid.columns-wide").type, "number");
  assert.equal(byName.get("layout.grid.columns-wide").resolvedValue, 12);
});

test("resolves aliases to their canonical value", () => {
  const tokens = flattenTokens({
    size: {
      "$type": "dimension",
      target: { "$value": { value: 24, unit: "px" } },
      control: { "$value": "{size.target}" },
    },
  });

  assert.equal(tokens[1].resolvedValue, "24px");
});

test("rejects aliases to unknown tokens", () => {
  assert.throws(
    () => flattenTokens({ size: { "$type": "dimension", control: { "$value": "{size.missing}" } } }),
    /Unknown token alias/,
  );
});

test("rejects circular aliases", () => {
  assert.throws(
    () => flattenTokens({
      size: {
        "$type": "dimension",
        first: { "$value": "{size.second}" },
        second: { "$value": "{size.first}" },
      },
    }),
    /Circular token alias/,
  );
});

test("rejects aliases whose token types do not match", () => {
  assert.throws(
    () => flattenTokens({
      tokens: {
        dimension: { "$type": "dimension", "$value": { value: 4, unit: "px" } },
        count: { "$type": "number", "$value": "{tokens.dimension}" },
      },
    }),
    /Token alias type mismatch/,
  );
});

test("rejects invalid dimensions and unsupported token types", () => {
  assert.throws(
    () => flattenTokens({ size: { "$type": "dimension", bad: { "$value": { value: 2, unit: "furlong" } } } }),
    /Unsupported dimension unit/,
  );
  assert.throws(
    () => flattenTokens({ color: { "$type": "color", primary: { "$value": "#000000" } } }),
    /Unsupported inherited token type/,
  );
});

test("renders deterministic CSS custom properties and TypeScript declarations", () => {
  const tokens = flattenTokens({
    spacing: {
      "$type": "dimension",
      1: { "$value": { value: 4, unit: "px" } },
    },
    layout: {
      "$type": "number",
      columns: { "$value": 12 },
    },
  });

  assert.match(renderCss(tokens), /--ynds-spacing-1: 4px;/);
  assert.match(renderCss(tokens), /--ynds-layout-columns: 12;/);
  assert.ok(renderTypeScript(tokens).includes('"spacing.1": "4px"'));
  assert.ok(renderTypeScript(tokens).includes('"layout.columns": 12'));
});

test("committed generated outputs exactly match the DTCG source", async () => {
  const source = JSON.parse(
    await readFile(new URL("../packages/tokens/src/tokens.json", import.meta.url), "utf8"),
  );
  const tokens = flattenTokens(source);
  const css = await readFile(new URL("../packages/tokens/dist/tokens.css", import.meta.url), "utf8");
  const typescript = await readFile(new URL("../packages/tokens/dist/tokens.ts", import.meta.url), "utf8");

  assert.equal(css, renderCss(tokens));
  assert.equal(typescript, renderTypeScript(tokens));
});
