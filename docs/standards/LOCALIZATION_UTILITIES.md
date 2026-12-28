# Localization Utilities

**Status:** Initial technical implementation for YNDS. Locale support and formatting behavior are project defaults, not a binding national language policy or official terminology approval.

## 1. Supported locale configuration

| Input aliases | Canonical locale | Language | Direction |
|---|---|---|---|
| `ar`, `ar-YE` | `ar-YE` | Arabic | RTL |
| `en`, `en-US` | `en` | English | LTR |

The initial default locale is `ar-YE`; the default currency is `YER`. Applications may pass an explicit supported locale. Unsupported locale identifiers fail explicitly to prevent accidental, silent language or direction changes.

## 2. Formatting API

The framework-neutral package at `packages/localization/src/index.mjs` exports:

- `resolveLocale(locale)`: returns the canonical locale, language tag, and text direction.
- `getDirection(locale)`: returns `rtl` or `ltr`.
- `formatNumber(value, options)`: formats finite numeric values using `Intl.NumberFormat`.
- `formatCurrency(value, options)`: formats finite amounts with an ISO 4217 currency code; defaults to YER.
- `formatDate(value, options)`: formats a valid date using `Intl.DateTimeFormat`.
- `formatList(items, options)`: formats string lists using `Intl.ListFormat`.

## 3. Determinism and validation

- Date-only ISO strings are interpreted as UTC.
- ISO date-time strings must include an explicit timezone; timezone-ambiguous strings are rejected.
- Date formatting defaults to UTC. Applications may explicitly override `timeZone` when local-time display is required.
- Number and currency inputs must be finite JavaScript numbers.
- Currency identifiers must be three-letter ISO 4217 codes supported by the runtime.
- Formatting output follows the runtime's ICU/CLDR data. Exact punctuation, spacing, and glyphs can differ between runtime data versions; applications requiring byte-identical output across runtimes must pin their runtime and ICU data.

## 4. Direction and document metadata

Applications own document metadata and should apply the resolved configuration to the document root, for example:

```js
const config = resolveLocale("ar-YE");
document.documentElement.lang = config.language;
document.documentElement.dir = config.direction;
```

Direction must not be inferred from a user's name, location, or profile. Use the RTL/LTR foundations for mixed-script isolation and semantic DOM ordering.

## 5. Scope boundaries

This initial package does not define official translations, legal terminology, government naming conventions, approved fonts, or national identity assets. Those require validation by the relevant authorized body. Institution-specific terminology should remain outside the shared locale configuration until governed and reviewed.
