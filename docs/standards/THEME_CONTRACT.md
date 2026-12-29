# YNDS National Theme Contract

**Contract:** 1.0.0  
**Status:** Provisional semantic contract; no national identity values are approved.

## Purpose and authority

This contract defines the shared semantic roles that a YNDS theme may supply. It is a technical interface stewarded by Momken. It does not establish a national palette, select official typefaces, prescribe an emblem or flag treatment, or claim government authorization.

The machine-readable slot registry is `packages/tokens/src/theme-contract.json`. It defines names, CSS custom properties, value types, and purposes. It intentionally contains no color, font, or radius values.

## Theme scope and inputs

Apply the `.ynds-theme` class to the root element of each themed application or institution boundary. Set the corresponding `--ynds-theme-*` input properties on that same element.

```css
.institution-theme {
  /* Map institution-approved values to YNDS semantic inputs. */
  --ynds-theme-color-action-primary: var(--institution-action);
  --ynds-theme-color-action-primary-foreground: var(--institution-action-foreground);
  --ynds-theme-font-family-arabic: var(--institution-arabic-font-stack);
  --ynds-theme-radius-control: var(--institution-control-radius);
}
```

```html
<div class="ynds-theme institution-theme" lang="ar" dir="rtl">
  <!-- YNDS components inherit this theme boundary. -->
</div>
```

Theme inputs are resolved by `packages/tokens/src/theme.css` into the existing YNDS semantic component and typography variables. Apply the theme class at every independently themed boundary; do not expect an input set on a nested descendant to change inherited output variables from an ancestor.

## Semantic roles

The initial contract includes:

- **Surfaces:** canvas, raised, and subtle.
- **Text:** primary, secondary, inverse, and link.
- **Boundaries:** default border, strong border, and keyboard focus ring.
- **Actions:** primary background, primary foreground, and primary hover.
- **Feedback:** success, warning, danger, and information.
- **Typography:** UI, Arabic, and Latin font-family stacks.
- **Shape:** control, card, and pill radii.

All CSS properties and required roles are listed in the JSON registry. Slot names are the contract; values remain supplied by an authorized theme owner.

## Protected core versus theme inputs

Institutional themes may set only the registered `--ynds-theme-*` input properties. Treat generated token properties and semantic implementation outputs as protected, including the prefixes registered in `protectedCorePropertyPrefixes` in the contract manifest.

Do not redefine spacing, sizing, breakpoints, typography scales, core colors, control internals, or generated token aliases as a workaround for missing theme slots. If a semantic role is missing, propose a versioned change to the shared contract rather than overriding a protected core property.

The institution API in `docs/standards/INSTITUTION_THEME_API.md` validates theme configuration, rejects protected-core overrides, and emits institution-scoped extension properties. It does not replace the shared slot registry or approve institution values.

## Provisional fallback values

`theme.css` includes generic fallback values so components remain usable before an institution provides theme inputs. These are implementation defaults only. They are not a national palette, do not represent approved identity colors, and must not be described as official.

A future national identity authority may approve values through a separate documented governance process. Until then, use generic implementation fallbacks and keep institution-owned values scoped to their own theme boundary.

## Accessibility and localization

- Validate foreground/background contrast for every surface and state combination before release.
- Keep focus-ring visibility independent from brand colors; do not remove focus indicators.
- Do not communicate feedback state by color alone.
- Validate font licensing, Arabic glyph coverage and shaping, diacritics, Latin rendering, zoom, and real-device behavior before selecting font assets.
- Theme roles are direction-neutral. Set `lang` and `dir` at the content boundary; RTL/LTR behavior remains driven by logical layout properties and language metadata.

## Integration order

```css
@import "@ynds/tokens/dist/tokens.css";
@import "@ynds/tokens/src/theme.css";
@import "@ynds/typography/src/typography.css";
@import "@ynds/components/src/components.css";
```

The generated DTCG token source remains the source of truth for core spacing, sizing, radius, breakpoint, and typography-scale tokens. The theme registry is a separate semantic input contract and does not alter generated token names or values.
