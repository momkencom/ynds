# RTL and LTR Layout Foundations

**Status:** Initial implementation standard. Directionality rules are framework-neutral and do not establish official national identity or governmental endorsement.

## 1. Objective

Provide one semantic layout system for Arabic RTL and English LTR interfaces. Direction must be expressed through document metadata and CSS logical properties, not duplicated direction-specific stylesheets or physical left/right offsets.

## 2. Direction ownership

- Set the page language and direction at the document root: Arabic pages use `<html lang="ar" dir="rtl">`; English pages use `<html lang="en" dir="ltr">`.
- Set `lang` and `dir` on embedded passages when their language or direction differs from the surrounding document.
- Prefer `dir="auto"` for user-entered text when the direction is not known in advance.
- Do not infer direction from a user's name, location, or personal profile.
- Do not use CSS to fake document direction. DOM reading order, keyboard order, and screen-reader order must remain meaningful.

## 3. CSS logical properties

Use logical properties for layout and alignment:

| Prefer | Avoid for directional layout |
|---|---|
| `margin-inline-start/end` | `margin-left/right` |
| `padding-inline-start/end` | `padding-left/right` |
| `inset-inline-start/end` | `left/right` |
| `border-inline-start/end` | `border-left/right` |
| `text-align: start/end` | `text-align: left/right` |
| `inline-size` / `min-inline-size` | `width` where logical sizing is intended |
| `block-size` / `min-block-size` | `height` where logical sizing is intended |
| `margin-block` / `padding-block` | top/bottom declarations where logical sizing is intended |

Physical properties remain appropriate for genuinely physical concepts (for example, a shadow's x/y offset or a media crop), but must not encode reading-direction layout.

## 4. DOM and component ordering

- Keep DOM order aligned with the semantic reading and interaction sequence.
- Use flex/grid logical placement and document direction; do not reverse arrays or duplicate markup solely to mirror a layout.
- Use `row` and `row-reverse` only when the component's semantics require it, not as a global RTL workaround.
- Navigation, breadcrumbs, forms, tables, and progress sequences must preserve a coherent reading and focus order in both directions.
- Directional icons may be mirrored only when their meaning is directional. Do not mirror logos, flags, photographs, play/pause, or other non-directional imagery.

## 5. Bidirectional text

- Use the HTML `<bdi>` element for user-controlled inline values embedded in surrounding text, such as names, identifiers, account references, and mixed-script values.
- Use `<bdo dir="ltr">` or `<bdo dir="rtl">` only when intentionally overriding the Unicode bidirectional algorithm for a known content requirement.
- Use `dir="auto"` for free-form user input where the first-strong character should determine direction.
- Keep phone numbers, URLs, email addresses, codes, and machine identifiers in a predictable direction where their syntax requires it; isolate them from surrounding Arabic or English text.
- Do not insert directional Unicode control characters as a substitute for semantic markup unless a documented interchange format explicitly requires them.

Example:

```html
<p lang="ar" dir="rtl">
  رقم الطلب: <bdi dir="ltr">YN-2026-00125</bdi>
</p>
<p lang="en" dir="ltr">
  Applicant: <bdi>أحمد</bdi>
</p>
<input type="text" dir="auto" />
```

## 6. YNDS CSS primitives

The initial direction stylesheet is `packages/rtl/src/direction.css`.

Import it after `packages/tokens/dist/tokens.css`. It provides:
- `.ynds-text-start` and `.ynds-text-end`.
- Logical inline auto margins.
- Logical inline and block padding using semantic spacing tokens with fallbacks.
- Flow spacing and inline/block gaps.
- `.ynds-flip-in-rtl` for directional glyphs only.
- `.ynds-bidi-isolate` as a CSS fallback; prefer semantic `<bdi>` for inline content.

The stylesheet does not set the document's direction. The application owns `lang` and `dir`.

## 7. Accessibility and responsive behavior

- Direction changes must not reorder the accessible name, DOM sequence, keyboard navigation, or focus order unexpectedly.
- Focus indicators must remain visible and must not rely on left/right positioning.
- Ensure long Arabic labels, Latin identifiers, URLs, and mixed-script strings wrap without clipping or obscuring controls.
- Avoid fixed inline widths that assume one writing direction.
- Test at 320 CSS px, 200% text resize, and 400% zoom/reflow where applicable.
- Tables and code-like content may need a locally constrained LTR region or horizontal scrolling; preserve headers and accessible context.
- Do not use color, icon mirroring, or position alone to communicate meaning.

## 8. Verification matrix

| Scenario | Expected result |
|---|---|
| Arabic page `lang="ar" dir="rtl"` | Inline start is right; inline end is left |
| English page `lang="en" dir="ltr"` | Inline start is left; inline end is right |
| Arabic text with Latin reference | Isolated reference retains its own direction |
| User input with unknown language | `dir="auto"` follows first-strong text |
| Directional arrow | Mirrored only when its meaning reverses |
| Keyboard and screen reader | Semantic DOM order remains unchanged |
| Narrow viewport and zoom | Content reflows without loss of functionality |

The automated repository test verifies the presence of logical-property primitives and examples. Browser-level visual, keyboard, and assistive-technology validation will be added with the React component and accessibility test workstreams; this stylesheet alone is not evidence of full WCAG conformance.

## 9. Governance

These are technical interoperability conventions maintained by Momken as project steward. They do not establish a government mandate or an officially approved national visual identity. Institutions may add local content styles but must preserve core directionality, semantic reading order, and accessibility requirements.
