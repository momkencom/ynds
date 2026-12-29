# Institutional Theme API

**Status:** Initial implementation of the provisional YNDS theme contract.

## Purpose

The API validates an institution-owned theme against the shared registry and generates CSS scoped to that institution. It separates:

- Shared semantic inputs: registered `--ynds-theme-*` slots.
- Institution-only extensions: `--ynds-institution-{id}-*` properties.
- Protected core outputs: generated tokens and YNDS component/typography implementation variables.

The API does not approve an institution's identity, select fonts, or establish government authorization. It enforces a fixed set of semantic color-contrast constraints described below; it is not a complete accessibility audit.

## Configuration

The API is implemented in `packages/tokens/src/institution-theme.mjs`. It reads the canonical `theme-contract.json` registry.

```js
import {
  validateInstitutionTheme,
  createInstitutionThemeCss,
} from "../packages/tokens/src/institution-theme.mjs";

const theme = {
  id: "ministry-of-health",
  name: "Ministry of Health",
  version: "1.0.0",
  theme: {
    "color.surface.canvas": "#ffffff",
    "color.surface.raised": "#ffffff",
    "color.surface.subtle": "#f5f5f5",
    "color.text.primary": "#171717",
    "color.text.secondary": "#525252",
    "color.text.inverse": "#ffffff",
    "color.text.link": "#1d4ed8",
    "color.border.default": "#737373",
    "color.border.strong": "#404040",
    "color.focus.ring": "#1d4ed8",
    "color.action.primary": "#404040",
    "color.action.primary-foreground": "#ffffff",
    "color.action.primary-hover": "#262626",
    "color.feedback.success": "#15803d",
    "color.feedback.warning": "#a16207",
    "color.feedback.danger": "#b91c1c",
    "color.feedback.info": "#1d4ed8",
    "font-family.ui": "system-ui, sans-serif",
    "font-family.arabic": "system-ui, sans-serif",
    "font-family.latin": "system-ui, sans-serif",
    "radius.control": "4px",
    "radius.card": "8px",
    "radius.pill": "9999px",
  },
  extensions: {
    color: { accent: "#6b7280" },
    dimension: { "sidebar-width": "18rem" },
    number: { "dashboard-columns": 3 },
  },
};

const result = validateInstitutionTheme(theme);
if (!result.valid) throw new Error(result.errors.join("\n"));

const css = createInstitutionThemeCss(theme);
```

The example values are generic implementation samples only. They are not approved national or institution identity values.

## Validation rules

- Institution IDs and extension names use lowercase kebab-case.
- The configuration requires a stable ID, display name, semantic version, and all required theme slots.
- Theme keys must match registered semantic slot names exactly. Raw core properties such as `--ynds-control-*`, `--ynds-spacing-*`, or arbitrary CSS declarations are rejected.
- Color values accept opaque 3- or 6-digit hexadecimal notation only. Alpha colors are rejected so contrast calculations remain deterministic. Font-family values accept a restricted plain-text stack. Dimensions accept non-negative `px`, `rem`, `em`, `%`, `vh`, `vw`, or zero. Numeric extension values must be finite.
- Unsupported extension groups, unsafe values, invalid identifiers, unknown slots, and more than 50 extension values are rejected.
- The API returns structured validation errors and throws before CSS generation if the configuration is invalid.

## Fixed accessibility contrast policy

The API applies non-configurable minimum contrast thresholds to registered semantic color pairs:

- **Normal text:** at least 4.5:1 for primary text, secondary text, links, and feedback colors against canvas, raised, and subtle surfaces.
- **Non-text UI:** at least 3:1 for default/strong borders and focus rings against canvas, raised, and subtle surfaces; primary action backgrounds (normal and hover) are checked against the canvas surface.
- **Action text:** at least 4.5:1 for primary-action foreground and inverse text against primary and hover action backgrounds.

The thresholds are exported as `ACCESSIBILITY_CONTRAST_THRESHOLDS` for inspection, but cannot be overridden by institution configuration. Unknown `accessibility` configuration fields are rejected. `calculateContrastRatio` exposes the WCAG relative-luminance ratio for opaque hexadecimal colors, and `getThemeAccessibilityIssues` reports the fixed semantic-pair failures.

Action-button boundaries on raised and subtle surfaces still require manual component-level review. These automated checks cover the registered pairs only. They do not replace manual review of component states, actual rendered backgrounds, focus appearance, font sizing, browser rendering, or assistive-technology behavior.

## Isolation guarantees

Generated CSS has exactly one institution-scoped selector:

```css
.ynds-theme[data-ynds-institution="ministry-of-health"] {
  --ynds-theme-color-action-primary: #404040;
  --ynds-institution-ministry-of-health-color-accent: #6b7280;
}
```

- No `:root`, global element, wildcard, or other institution selector is emitted.
- Shared semantic slots use the registered `--ynds-theme-*` namespace.
- Extension slots use `--ynds-institution-{id}-{type}-{name}`; they cannot redefine protected core variables.
- Different institution IDs produce separate selectors and separate extension property namespaces.
- Add `class="ynds-theme"` and the matching `data-ynds-institution` attribute to the same application boundary.

## Accessibility and governance

The API validates syntax, namespace isolation, and the listed semantic contrast pairs; it is not a complete visual accessibility audit. Each institution must still review all component states, keyboard focus appearance, Arabic font licensing and shaping, Latin rendering, zoom, and responsive behavior.

Momken provides the technical contract only. Institutions own their theme values and extensions. Any national identity values require approval from the duly authorized national body.
