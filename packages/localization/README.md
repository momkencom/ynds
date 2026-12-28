# YNDS localization utilities

Dependency-free locale configuration and deterministic formatting helpers for the supported Arabic (Yemen) and English locales.

## Supported locales

| Locale input | Canonical locale | Language | Direction |
|---|---|---|---|
| `ar`, `ar-YE` | `ar-YE` | Arabic | RTL |
| `en`, `en-US` | `en` | English | LTR |

The default locale is `ar-YE`; the default currency is `YER`. Unsupported locales fail explicitly rather than silently falling back.

## Usage

```js
import {
  resolveLocale,
  getDirection,
  formatNumber,
  formatCurrency,
  formatDate,
  formatList,
} from "./src/index.mjs";

const locale = resolveLocale("ar");
document.documentElement.lang = locale.language;
document.documentElement.dir = locale.direction;

formatNumber(12345.67); // Arabic locale formatting
formatCurrency(12500, { currency: "YER" });
formatDate("2026-12-29"); // Date-only values are interpreted in UTC
formatList(["الخدمات", "المستخدمون"], { locale: "ar-YE" });
getDirection("en"); // "ltr"
```

## Date and number behavior

- Number inputs must be finite JavaScript numbers.
- Currency codes must be three-letter ISO 4217 identifiers supported by the runtime's Intl implementation.
- Date inputs may be valid `Date` objects, timestamps, ISO date-only strings, or ISO date-time strings with an explicit timezone.
- Date-only strings are interpreted as UTC. Date formatting defaults to UTC to avoid host-timezone-dependent output; callers may explicitly override `timeZone`.
- Formatting is provided by the JavaScript `Intl` APIs and therefore uses the runtime's ICU/CLDR data. Exact punctuation and glyphs can vary with runtime data versions.

The package does not choose official fonts, national identity assets, or institution-specific terminology.
