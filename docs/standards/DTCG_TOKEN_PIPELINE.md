# DTCG Token Source and Build Pipeline

**Status:** Initial technical implementation. Numeric values are candidate implementation defaults, not approved national identity values.

## 1. Specification and scope

The source format follows the Design Tokens Community Group (DTCG) Format Module **2025.10**, the first stable specification release. It is a W3C Community Group specification, not a W3C Standard or a W3C Recommendation.

- Specification: https://www.designtokens.org/tr/2025.10/
- Format report: https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/

The current YNDS pipeline deliberately implements a documented subset needed by the initial foundations: nested groups, inherited `$type`, `$description`, `dimension` tokens, `number` tokens, and same-type aliases. It is not a general-purpose validator for every DTCG token type or extension.

## 2. Source of truth

The canonical source is:

```text
packages/tokens/src/tokens.json
```

Token sources are framework-neutral. Components and applications must consume generated semantic tokens rather than duplicate raw values.

The current source includes candidate spacing, sizing, radius, breakpoint, grid, and typography-size values. Color palette values and concrete font-family selections are intentionally excluded: they remain pending the relevant identity, licensing, accessibility, and governance reviews.

## 3. Supported token contract

- Token and group names are case-sensitive and may not contain `.`, `{`, or `}`, or begin with `$`.
- Group-level `$type` is inherited by child groups and tokens unless overridden.
- `dimension` values use an object with a finite numeric `value` and a supported CSS unit.
- `number` values must be finite JSON numbers.
- Aliases use the DTCG reference form, for example `{size.touch-target.minimum}`.
- Alias targets must exist and have the same token type.
- Circular aliases, unknown references, unsupported types, and invalid dimensions fail the build.

The implementation currently supports `px`, `rem`, `em`, `%`, `vh`, and `vw` dimensions. Expand this contract only with tests and documented compatibility review.

## 4. Build outputs

The deterministic build creates:

| Output | Purpose |
|---|---|
| `packages/tokens/dist/tokens.css` | CSS custom properties prefixed with `--ynds-` |
| `packages/tokens/dist/tokens.ts` | Typed, immutable TypeScript token map and token-name/value types |

Aliases are resolved to their canonical values in both outputs. Generated files are committed so consumers and reviewers can inspect the exact result. Do not edit generated files manually.

## 5. Commands

From the repository root with Node.js 22 or later:

```sh
pnpm run build:tokens
pnpm run check:tokens
pnpm test
```

- `build:tokens` regenerates both outputs from the source JSON.
- `check:tokens` verifies that committed outputs exactly match a fresh deterministic render without changing files.
- `test` covers source flattening, inherited types, alias resolution, invalid references, cycles, type mismatches, unsupported values, output formatting, and generated-file consistency.

CI runs the build, reproducibility check, and test suite on pull requests and pushes to `main`.

## 6. Semantic theme contract

The national/institutional semantic theme input contract is maintained separately from the DTCG token source:

- Registry: `packages/tokens/src/theme-contract.json`
- Scoped adapter: `packages/tokens/src/theme.css`
- Standard: `docs/standards/THEME_CONTRACT.md`

The registry defines semantic input slots and protected core-property namespaces; it intentionally contains no national color or font values. The adapter provides neutral implementation fallbacks and maps registered theme inputs into existing component and typography variables. It is not processed by the DTCG token generator and does not change generated token names or values.

## 7. Governance and future extensions

All current numeric values are proposals for implementation evaluation. They must be tested against real components, Arabic RTL and English LTR content, responsive layouts, and accessibility criteria before being treated as release-approved defaults.

No national palette, official typeface, emblem, flag treatment, or government endorsement is established by this pipeline. Only a duly authorized national body can approve binding national identity assets or standards.

The initial validator is intentionally dependency-free to keep the repository foundation installable while the token contract is established. Before broad multi-platform distribution, evaluate migration to the selected Style Dictionary toolchain against this contract and add compatibility tests. Such a migration must preserve the DTCG source as the single source of truth and must not silently change generated token names or values.
