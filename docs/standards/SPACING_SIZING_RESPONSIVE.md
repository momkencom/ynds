# Spacing, Sizing, and Responsive Foundations

**Status:** Technical specification proposal. Numeric scales below are implementation defaults for evaluation, not official national measurements or identity values.

## 1. Purpose and constraints

This standard defines consistent spacing, sizing, radii, elevation, breakpoints, grids, and responsive behavior for YNDS. It is framework-neutral and supports Arabic RTL and English LTR. Momken maintains this as technical steward; it does not establish government endorsement.

## 2. Token naming

Use lowercase dot-separated semantic paths:
- `spacing.<step>` for layout gaps and padding.
- `size.<role>` for control and content dimensions.
- `radius.<role>` for corner treatment.
- `elevation.<level>` for layered surfaces.
- `breakpoint.<name>` for responsive thresholds.
- `layout.container.<name>`, `layout.grid.*` for page geometry.

Components consume semantic tokens, not arbitrary pixel literals. Raw primitives belong in a separate namespace and are referenced by semantic aliases.

## 3. Spacing scale

Use a 4px base unit with a constrained scale. Candidate values:

| Token | Value |
|---|---:|
| `spacing.0` | 0 |
| `spacing.1` | 4px |
| `spacing.2` | 8px |
| `spacing.3` | 12px |
| `spacing.4` | 16px |
| `spacing.5` | 20px |
| `spacing.6` | 24px |
| `spacing.8` | 32px |
| `spacing.10` | 40px |
| `spacing.12` | 48px |
| `spacing.16` | 64px |
| `spacing.20` | 80px |

Use smaller steps for dense control internals and larger steps for section separation. Avoid introducing near-duplicate values without a documented use case. Prefer CSS logical properties such as `padding-inline`, `margin-block`, and `inset-inline-start` so the same spacing rules work in RTL and LTR.

## 4. Sizing and control geometry

Define semantic size roles for:
- Interactive control minimum block sizes: compact, default, and comfortable.
- Icon sizes: inline, control, and display.
- Content widths: narrow reading, standard form, and wide dashboard.
- Touch targets: meet WCAG 2.2 target-size requirements; use at least 24 by 24 CSS pixels or satisfy the applicable spacing exception, with a larger 44–48px design target for primary touch controls where practical.
- Form fields and buttons: align consistently within a control size tier; labels and helper text must not be clipped.

Do not use fixed heights for text-bearing controls when content may wrap or user text scaling is enabled. Prefer min-block-size with padding and allow the component to grow.

## 5. Radii and elevation

Radius roles should be limited and semantic: `radius.none`, `radius.subtle`, `radius.control`, `radius.card`, and `radius.pill`. Use consistent radii within component families. Avoid using shape alone to communicate status or hierarchy.

Elevation roles (`elevation.0` through `elevation.3`) describe layering, not decoration. Prefer borders and surface contrast for structure; reserve shadows for overlays and meaningful separation. Elevation must not be the only indicator that an element is interactive or modal. Dark mode requires independently reviewed shadow and border treatment.

## 6. Breakpoints and responsive behavior

Breakpoint values are content-driven implementation thresholds, not device categories. Initial candidate thresholds:
- `breakpoint.sm`: 640 CSS px
- `breakpoint.md`: 768 CSS px
- `breakpoint.lg`: 1024 CSS px
- `breakpoint.xl`: 1280 CSS px
- `breakpoint.2xl`: 1536 CSS px

These values are proposals and may be adjusted after content testing. Components must adapt when their container is constrained; avoid assuming every viewport maps to a specific device. Start with the narrowest layout and progressively enhance columns and navigation as space permits.

## 7. Grid and containers

Use a fluid grid with 12 columns at wide breakpoints, fewer columns or a single column on narrow screens, and consistent logical gutters. Define container roles such as `layout.container.reading`, `layout.container.standard`, and `layout.container.wide`. Reading content should remain comfortably narrow; dashboards may use wider containers.

Arabic and English examples:
- Arabic RTL: page content begins at inline-start (right); navigation and grid ordering follow document direction.
- English LTR: page content begins at inline-start (left); the same logical layout rules apply.
- Do not reverse DOM order merely to achieve visual alignment. Use semantic order and logical CSS.
- Tables and data-dense content may use controlled horizontal scrolling on small screens, with accessible indication and preserved row/column context.

## 8. Responsive rules

- No horizontal page scrolling at 320 CSS px except content whose semantics require two-dimensional layout, such as data tables.
- Reflow content without loss of information or functionality at 400% zoom where WCAG reflow applies.
- Navigation may collapse, but all destinations and actions must remain keyboard and screen-reader accessible.
- Forms should become single-column when width is insufficient; labels remain associated and errors stay adjacent to their fields.
- Avoid fixed-position controls obscuring content or focus.
- Use fluid widths and max-width constraints rather than hard-coded viewport assumptions.
- Test both directions, long Arabic labels, long Latin strings, and mixed-script identifiers.

## 9. Traceability and validation

Each implemented token must record its semantic purpose, primitive mapping, unit, status (proposed/approved/deprecated), and change history. Validate:
- No undefined token references or duplicate semantic names.
- Spacing and sizing values resolve to documented scale entries.
- Responsive layouts at 320, 360, 768, 1024, and 1440 CSS px, plus zoom/reflow checks.
- RTL and LTR layout behavior, including logical margins, padding, grids, and navigation.
- Touch target sizing, keyboard focus visibility, and content not clipped at text zoom.
- Representative component screenshots and automated visual/layout checks once implementation packages exist.

## 10. DTCG and implementation boundary

When token sources are introduced, use the current stable W3C Design Tokens Community Group format with appropriate types (for example `dimension` and `number`). Keep token source independent of React, Tailwind, and CSS output. The token pipeline issue defines exact serialization, aliases, and platform outputs. Candidate values in this document are not yet published tokens.

## 11. Institutional extension boundaries

Institutions may add documented layout variants where necessary, but must not remove core spacing roles, break minimum target sizes, disable responsive reflow, or introduce direction-specific hacks that break the opposite script direction. Shared core values can only be changed through the project governance and compatibility process.

## 12. Acceptance checklist

- [x] Semantic spacing, sizing, radius, elevation, breakpoint, and layout namespaces defined.
- [x] Candidate scales and responsive rules documented.
- [x] Arabic RTL and English LTR examples included.
- [x] Traceability and validation requirements defined.
- [x] No official national endorsement claimed.
- [ ] Candidate values validated against implemented components and real content before release.
