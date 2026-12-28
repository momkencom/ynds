# Semantic Color Token Model

**Status:** Technical proposal — semantic names are proposed for implementation; all palette values remain unassigned pending authorized national identity review.

## 1. Purpose and authority

This specification defines the semantic roles and naming contract for color tokens in the Yemen National Design System (YNDS). It is a technical design-system proposal maintained by Momken as technical steward. It is not an official national color standard and does not establish government endorsement.

The model deliberately separates **what a color means** from **which color value is assigned**. No national flag, emblem, seal, ministry brand, or other official identity asset is inferred or reproduced here.

## 2. Design principles

- Use semantic roles rather than names tied to a hue, pigment, or visual trend.
- Keep text, surface, border, action, feedback, and focus roles distinct.
- Make state and interaction explicit; do not communicate status by color alone.
- Support light and dark color schemes without changing token meaning.
- Keep the national core stable; institutional extensions may use only documented extension slots.
- Require contrast and accessibility verification for every concrete value assignment.
- Keep color values independent of React, CSS frameworks, and component implementations.

## 3. Token naming contract

Use lowercase dot-separated paths with the `color` namespace:

```text
color.<role>.<purpose>.<variant>
```

The final segment is optional when a role has only one value. Names describe semantic purpose, not a raw color. Examples:

- `color.text.primary`
- `color.surface.canvas`
- `color.border.subtle`
- `color.action.primary.background`
- `color.feedback.critical.text`

Do not introduce names such as `blue-500`, `dark-gray`, or `ministry-red` as semantic tokens. Raw palette primitives, if required by a later implementation, must be kept in a separate primitive namespace and must not be used directly by product components.

## 4. Semantic role catalogue

| Group | Token roles | Intended use |
|---|---|---|
| Text | `text.primary`, `text.secondary`, `text.muted`, `text.inverse`, `text.link`, `text.disabled` | Body text, supporting content, low-emphasis text, text on contrasting surfaces, links, and unavailable content |
| Surface | `surface.canvas`, `surface.default`, `surface.raised`, `surface.sunken`, `surface.inverse`, `surface.disabled` | Page background, standard containers, elevated containers, recessed regions, inverse contexts, and disabled regions |
| Border | `border.default`, `border.subtle`, `border.strong`, `border.interactive`, `border.disabled` | Standard separation, low-emphasis separation, high-emphasis boundaries, interactive outlines, and disabled boundaries |
| Action | `action.primary.background`, `action.primary.text`, `action.primary.hover`, `action.primary.pressed`, `action.secondary.background`, `action.secondary.text`, `action.secondary.hover`, `action.secondary.pressed` | Primary and secondary actionable controls across their interaction states |
| Focus | `focus.ring` | Visible keyboard focus indicator; must remain distinguishable against adjacent surfaces |
| Feedback | `feedback.success`, `feedback.warning`, `feedback.critical`, `feedback.informational` | Semantic status and system feedback; each role may expose `background`, `text`, `border`, and `icon` subroles when needed |
| Selection | `selection.background`, `selection.text` | Selected rows, options, and other selected content |
| Overlay | `overlay.scrim` | Backdrop behind modal and drawer content |

This catalogue defines roles, not a requirement that every application display every role. Components should consume the narrowest applicable semantic token.

## 5. State and scheme behavior

Interactive tokens must define the states actually supported by the component: default, hover, pressed, focus-visible, disabled, and selected. Do not simulate missing states by applying arbitrary opacity to unrelated tokens.

The same semantic token name must preserve its meaning in both light and dark schemes. Scheme-specific values may differ, but the mapping must be tested independently. A dark scheme is a supported implementation target, not a separate semantic vocabulary.

Feedback colors must always be paired with visible text, an icon, or another non-color cue. Critical and warning states must not rely on hue alone.

## 6. Accessibility and verification requirements

Concrete token values cannot be approved solely by visual inspection. Before a value set is accepted:

- Verify WCAG 2.2 AA text contrast: at least 4.5:1 for normal text and 3:1 for large text.
- Verify non-text contrast of at least 3:1 for meaningful component boundaries, states, and graphical indicators where WCAG applies.
- Check focus indicators against adjacent colors and ensure they are not obscured.
- Test default, hover, pressed, focus-visible, disabled, selected, and feedback states where applicable.
- Test both light and dark schemes, Arabic RTL and English LTR contexts, and common zoom/responsive conditions.
- Record measured foreground/background pairs and the tool or method used for contrast verification.

These checks are necessary but do not replace human accessibility review with keyboard and assistive technology.

## 7. W3C DTCG representation

When token source files are introduced, use the W3C Design Tokens Community Group format and its current stable specification. Semantic tokens should use `$type: "color"` and reference approved palette primitives through aliases where appropriate.

Illustrative shape only (not a published token value):

```json
{
  "color": {
    "text": {
      "primary": {
        "$type": "color",
        "$value": "{color.palette.pending}"
      }
    }
  }
}
```

The example intentionally uses a non-resolvable placeholder. It must not be shipped as a valid token source or treated as an assigned color. The token build-pipeline issue will define source validation, aliases, and generated outputs.

## 8. National core and institutional boundaries

The national core owns the semantic role names and their accessibility contract. Institutions may configure values only through explicitly documented extension slots after the relevant governance process is defined.

Institutional themes must not:
- Rename or remove protected semantic roles.
- Weaken contrast or focus requirements.
- Replace feedback meaning (for example, use a critical token to represent success).
- Change component state semantics.
- Claim that provisional values are official national identity assets.

An institution-specific brand accent may be added through an extension slot; it must not silently redefine `color.action.primary`, feedback roles, or other protected core semantics.

## 9. Provisional status and approval gate

At this stage, all actual color values are **TBD**. No hex, RGB, HSL, OKLCH, or named-color palette is selected by this document.

A future value proposal must include:
1. Source and rights/provenance for each proposed identity asset or palette input.
2. Explicit designation as provisional or approved, with the approving authority and evidence.
3. Light and dark mappings for each required semantic role.
4. Contrast results for all required foreground/background pairs.
5. Review of feedback, focus, disabled, and interactive states.
6. Arabic-first and English layout examples.
7. A documented change record and compatibility impact.

Only a duly authorized national body can validate official national identity assets or binding national standards. Until that happens, values remain provisional proposals and must not be represented as official.

## 10. Acceptance checklist

- [x] Semantic roles are separated from literal palette values.
- [x] Token naming is consistent and hue-independent.
- [x] Light and dark scheme behavior is defined.
- [x] Accessibility verification requirements are documented.
- [x] Institutional extension boundaries are explicit.
- [x] Official identity approval is not claimed.
- [ ] Concrete palette values are proposed and independently reviewed in a future, authorized decision.
