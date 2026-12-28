# YNDS React components — foundational controls

Framework components for button, input, textarea, and field validation. The consuming application must provide React; this private workspace package intentionally does not pin or install an application React version.

## Import

```tsx
import { Button, Input, Textarea, FieldError } from "@ynds/components";
import "@ynds/components/src/components.css";
```

Import generated tokens before component styles. Typography and RTL foundations may be imported at the application boundary.

## Examples

```tsx
<Button type="submit">حفظ</Button>
<Button variant="outline" size="sm">إلغاء</Button>
<Button loading aria-live="polite">جارٍ الحفظ</Button>

<label htmlFor="national-id">رقم الهوية</label>
<Input id="national-id" name="nationalId" autoComplete="off" required />
<Textarea id="notes" name="notes" rows={4} />
<FieldError id="national-id-error">يرجى إدخال رقم صحيح</FieldError>
```

For validation, set `invalid` and connect the error with `aria-describedby`:

```tsx
<Input id="email" type="email" invalid aria-describedby="email-error" />
<FieldError id="email-error">أدخل بريداً إلكترونياً صالحاً</FieldError>
```

## API

- `Button`: native button attributes, `variant` (primary, secondary, outline, ghost, danger), `size` (sm, md, lg), `loading`. Defaults to `type="button"`; loading disables activation and exposes `aria-busy`.
- `Input`: native input attributes and `invalid`; forwards refs and preserves native form behavior.
- `Textarea`: native textarea attributes and `invalid`; forwards refs and preserves native form behavior.
- `FieldError`: renders an alert message. Associate it to its control using `aria-describedby`.

## RTL, localization, and accessibility

Use semantic labels, stable IDs, `lang` and `dir` on the owning document or form region. Controls use logical padding and start alignment; native input direction is not forcibly changed because values such as email, URLs, and identifiers may require LTR. Use `dir="auto"` or explicit direction on individual controls when the value's expected script is known.

Focus indicators are visible, controls expose native disabled/invalid semantics, and reduced-motion preferences are considered. Color tokens are neutral implementation defaults, not an approved national palette. Validate contrast in each consuming theme and perform browser/keyboard/screen-reader checks before claiming WCAG conformance.
