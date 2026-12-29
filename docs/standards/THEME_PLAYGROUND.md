# Institutional Theme Playground

**Status:** Interactive technical preview of the provisional YNDS theme contract 1.0.0.

## Purpose

The playground at `https://momkencom.github.io/ynds/theme-playground/` lets institution teams edit registered semantic theme slots, inspect a live responsive sample, switch Arabic RTL / English LTR and light / dark examples, review the contract's fixed contrast pairs, and export a JSON configuration or institution-scoped CSS.

## Contract and safety boundaries

- The editor loads the canonical `packages/tokens/src/theme-contract.json` copied into the Pages artifact at build time; it does not maintain a second slot registry.
- Only the 23 registered semantic slots are editable. Protected Core tokens, global selectors, and arbitrary CSS declarations are not exposed.
- Exported CSS uses exactly `.ynds-theme[data-ynds-institution="{id}"]` and the registered `--ynds-theme-*` properties.
- Institution IDs are restricted to lowercase kebab-case; colors are opaque hexadecimal values; font stacks and dimensions use the same restricted formats as the theme API.
- Contrast feedback mirrors the fixed semantic pairs and thresholds in `institution-theme.mjs`: 4.5:1 for text, 3:1 for non-text boundaries, and 4.5:1 for action text.
- The preview's dark and light presets are demonstration inputs only. The editor does not save data to a server or submit institutional identity for approval.

## Use

1. Open the playground and edit the institution ID and display name.
2. Adjust color, font-stack, and radius values. The preview updates locally.
3. Review contrast feedback. Resolve reported pairs before exporting.
4. Export JSON for a theme configuration or CSS for a scoped integration. Validate the exported configuration again with `validateInstitutionTheme` in the authoritative package before application deployment.

## Limitations

The playground is a client-side design aid, not the authoritative validator or a complete accessibility audit. It does not cover every rendered component state, focus appearance, image/text overlays, browser color management, font licensing/shaping, zoom/reflow, keyboard-only use, screen readers, or real-device testing. Passing the displayed checks is not a WCAG 2.2 AA conformance claim.

Momken is the technical steward only. Theme values remain owned by each institution. No government endorsement, national identity approval, or statutory authority is implied.
