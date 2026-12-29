# YNDS theme contract and institutional theme API

This directory contains the shared semantic theme registry, its CSS adapter, and the institution theme validation/generation API.

## Files

- `src/theme-contract.json`: versioned semantic role registry; contains no approved identity values.
- `src/theme.css`: scoped `.ynds-theme` adapter with generic implementation fallbacks.
- `src/institution-theme.mjs`: validates institution configuration and generates isolated CSS.
- `../../docs/standards/THEME_CONTRACT.md`: shared theme contract.
- `../../docs/standards/INSTITUTION_THEME_API.md`: API and isolation rules.

## API

Import `validateInstitutionTheme`, `createInstitutionThemeCss`, `calculateContrastRatio`, `getThemeAccessibilityIssues`, and `ACCESSIBILITY_CONTRAST_THRESHOLDS` from `src/institution-theme.mjs`. The API is dependency-free and requires Node.js 22 or later.

The institution ID is used in the CSS scope and extension namespace. Only registered semantic roles may be set as theme inputs; institution-specific extension values are emitted under a distinct `--ynds-institution-{id}-*` namespace.
