# Arabic and Latin Typography Token Model

**Status:** Technical proposal — token roles and fallback behavior are defined; font selections and licensed font assets remain unassigned pending evaluation and approval.

## 1. Purpose and authority

This specification defines the typography contract for YNDS across Arabic-first RTL and English LTR experiences. It is maintained by Momken as technical steward. It is not an official government typeface standard and does not claim endorsement by a Yemeni public authority.

The model separates typographic roles from specific font files. No font is selected or bundled by this proposal. A future font choice must document provenance, license, redistribution rights, supported scripts, and rendering test evidence.

## 2. Principles

- Arabic and English are first-class scripts with equivalent hierarchy and legibility.
- Use semantic typography roles; components must not depend on arbitrary font names or one-off sizes.
- Prefer readable line lengths, clear hierarchy, and sufficient line height.
- Use font stacks with robust system fallbacks; never assume a web font is installed.
- Preserve language-appropriate shaping, joining, punctuation, and numeral behavior.
- Keep typography tokens framework-neutral and independent of CSS direction.
- Institutional extensions may add approved brand typography only through documented slots; they cannot degrade core readability or accessibility.

## 3. Token namespace and role model

Use lowercase dot-separated paths under `typography`. The semantic role is stable across scripts; script-specific values may be assigned where glyph metrics require it.

Core roles:

| Role | Intended use |
|---|---|
| `typography.family.arabic` | Arabic-script primary family |
| `typography.family.latin` | Latin-script primary family |
| `typography.family.ui` | UI fallback stack / script-aware family selection |
| `typography.weight.regular` | Standard reading text |
| `typography.weight.medium` | Emphasis and controls |
| `typography.weight.semibold` | Subheadings and stronger emphasis |
| `typography.weight.bold` | Headings and high emphasis |
| `typography.size.*` | Named type scale from caption through display |
| `typography.line-height.*` | Role-specific line-height values |
| `typography.letter-spacing.*` | Script-aware tracking where appropriate |
| `typography.paragraph-spacing.*` | Vertical rhythm between paragraphs |

Recommended semantic size roles are `caption`, `body-sm`, `body`, `body-lg`, `label`, `title-sm`, `title`, `title-lg`, `display-sm`, and `display`. Components should consume roles rather than hard-coded values.

## 4. Font family and fallback contract

- Resolve the primary family by content language/script, not by page direction alone. Mixed-script content may require per-run fallback.
- Provide a complete fallback chain ending in a generic family such as `sans-serif`; the exact installed system fonts vary by platform.
- Use CSS font-family lists and allow the browser's shaping engine to select glyph fallbacks for missing characters.
- Do not use an icon font as a text family.
- Do not synthesize a font weight unless the selected font's behavior has been reviewed; prefer available real weights.
- Test Arabic joining, diacritics, punctuation, numerals, Latin text embedded in Arabic, and bidirectional isolates.
- Avoid forced letter spacing on connected Arabic text. Default Arabic tracking should be neutral unless a typeface-specific test demonstrates otherwise.
- Font files must not be added until their license permits the intended hosting, embedding, modification, and redistribution.

The token model does not prescribe a particular Arabic or Latin font. Font candidates require a separate documented selection decision.

## 5. Type scale, weights, and line height

Use a modular, named scale rather than arbitrary component values. Values should be expressed in scalable units (normally rem) and tested at browser zoom and responsive breakpoints. A later implementation may use fluid interpolation for selected display roles, but must preserve minimum and maximum readable sizes.

Weight roles map to conventional numeric CSS weights where supported: regular 400, medium 500, semibold 600, and bold 700. A chosen font may expose a smaller set; map roles to actual available weights and document any mapping rather than silently synthesizing.

Line-height must be evaluated against actual Arabic and Latin glyph metrics. As an initial review range (not a binding token value), body text commonly needs approximately 1.5–1.8 line-height for Arabic and 1.4–1.7 for Latin. Headings may use tighter values only after checking diacritics, ascenders, descenders, and wrapping. Do not clip glyphs or diacritics.

Paragraph spacing and heading margins should use a consistent spacing scale. Prefer CSS logical properties so RTL and LTR layouts share the same rules.

## 6. Direction, language, and mixed-script behavior

- Set the document language and direction explicitly at the appropriate document or content boundary (for example, `lang="ar"` with `dir="rtl"`, or `lang="en"` with `dir="ltr"`).
- Use `dir="auto"` only for genuinely unknown or user-generated direction; do not use it as a substitute for correct locale metadata.
- Isolate embedded opposite-direction identifiers, URLs, account numbers, and code using semantic markup or Unicode bidi isolation; do not reorder text manually.
- Keep punctuation, lists, form labels, tables, and inline validation messages correct in both directions.
- Use logical CSS properties (inline/block start/end) rather than left/right-specific typography spacing.
- Do not assume Arabic numerals or Western digits universally; numeral formatting is a localization decision, not a font-family decision.

## 7. Accessibility and responsive verification

Before approving a font and scale:
- Verify text remains readable at 200% zoom and reflows without loss of content or functionality.
- Review line length, paragraph density, line-height, and text resizing on narrow mobile viewports.
- Confirm focus labels, errors, helper text, and control labels remain legible and are not truncated.
- Test keyboard navigation and screen-reader pronunciation with correct language metadata.
- Check Arabic shaping and diacritics at all supported weights and sizes.
- Verify mixed Arabic/Latin strings, punctuation, dates, numbers, and identifiers in RTL and LTR contexts.
- Review contrast separately under the semantic color standard; typography does not replace contrast requirements.
- Include human review on representative devices and browsers; automated checks alone are insufficient.

## 8. W3C DTCG representation

When source tokens are implemented, use the current stable W3C Design Tokens Community Group format. Use appropriate types such as `fontFamily`, `fontWeight`, `dimension`, and `number` as defined by the adopted specification and tooling. Keep token sources framework-neutral and record any format/tool interoperability constraints.

Illustrative shape only — these placeholders are deliberately unresolved and must not be shipped as valid token values:

```json
{
  "typography": {
    "family": {
      "arabic": {
        "$type": "fontFamily",
        "$value": ["<approved-arabic-family>", "sans-serif"]
      },
      "latin": {
        "$type": "fontFamily",
        "$value": ["<approved-latin-family>", "sans-serif"]
      }
    }
  }
}
```

The token pipeline issue will define validation, aliasing, platform output, and generated CSS. The example above is explanatory only.

## 9. Institutional extension boundaries

Institutions may define an optional display/brand family through a future documented extension slot, subject to licensing, language coverage, and accessibility review. Institutional themes must not:
- Replace or remove required Arabic/Latin core family roles.
- Override the shared type scale or reduce minimum readability requirements without a reviewed exception process.
- Introduce unlicensed or non-redistributable font assets into shared packages.
- Break Arabic shaping, bidirectional behavior, or mixed-script fallback.
- Claim that a proposed font is an official national typeface without authorization.

## 10. Approval gate and acceptance checklist

A future font selection proposal must include:
1. Font family and version, publisher/source, license text, and redistribution/embedding rights.
2. Script and glyph coverage evidence, including Arabic shaping and required punctuation.
3. Available weights and variable-font axis support, if applicable.
4. Rendered specimens for Arabic, English, and mixed-script content.
5. Responsive, zoom, browser, and assistive-technology review.
6. Documented token mappings, fallback stacks, and migration impact.
7. Approval status and the responsible approving authority.

- [x] Semantic typography roles are defined.
- [x] Arabic and Latin family roles and fallback behavior are specified.
- [x] Weight, type-scale, line-height, and tracking contracts are documented.
- [x] RTL/LTR and mixed-script requirements are documented.
- [x] Accessibility and responsive verification requirements are documented.
- [x] No official typeface or endorsement is claimed.
- [ ] Concrete font families and token values are selected and reviewed in a separate authorized decision.
