# YNDS RTL foundations

Framework-neutral CSS foundations for bidirectional layouts.

## Usage

Load generated tokens before direction primitives:

```css
@import "../../tokens/dist/tokens.css";
@import "./src/direction.css";
```

Set language and direction semantically in the document:

```html
<html lang="ar" dir="rtl">
```

Use logical classes such as `ynds-text-start`, `ynds-padding-inline`, and `ynds-flow-space`. Prefer CSS logical properties directly for component-specific styles. Use `<bdi>` for inline mixed-direction values.

See [RTL and LTR Layout Foundations](../../docs/standards/RTL_LTR_FOUNDATIONS.md) for the complete contract and verification matrix.
