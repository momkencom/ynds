# YNDS React components — foundational controls

Framework components for buttons, text fields, selection controls, and field validation. The consuming application must provide React; this private workspace package intentionally does not pin or install an application React version.

## Import

```tsx
import {
  Button, Input, Textarea, FieldError, Select, Checkbox,
  RadioGroup, Radio, Switch, Combobox,
} from "@ynds/components";
import "@ynds/components/src/components.css";
```

Import generated tokens before component styles. Typography and RTL foundations may be imported at the application boundary.

## Examples

```tsx
<Button type="submit">حفظ</Button>
<Input id="national-id" name="nationalId" required />
<Select id="region" name="region" defaultValue="">
  <option value="" disabled>اختر المنطقة</option>
  <option value="sanaa">صنعاء</option>
</Select>
<Checkbox name="consent" value="yes" />
<RadioGroup legend="نوع الطلب">
  <label><Radio name="kind" value="new" /> جديد</label>
  <label><Radio name="kind" value="renewal" /> تجديد</label>
</RadioGroup>
<label htmlFor="notifications">التنبيهات</label>
<Switch id="notifications" name="notifications" />
<Combobox aria-label="ابحث عن خدمة" options={["الجوازات", "السجل المدني"]} />
```

For validation, set `invalid` and connect the error with `aria-describedby`. Always provide a visible label for form controls. `RadioGroup` renders a fieldset and legend; individual radio labels remain the caller's responsibility.

## API

- `Button`: native button attributes, variants, sizes, and loading state.
- `Input` / `Textarea`: native text-control attributes, forwarded refs, and `invalid`.
- `Select`: native select attributes, children for options, forwarded ref, and `invalid`.
- `Checkbox` / `Radio`: native checkbox/radio input attributes and forwarded refs.
- `RadioGroup`: semantic fieldset/legend wrapper.
- `Switch`: native checkbox with `role="switch"`; use a visible associated label.
- `Combobox`: text input connected to a native `datalist`; options accept strings or `{ value, label }` objects. Browser support and interaction are native and may vary.
- `FieldError`: renders an alert message. Associate it to its control using `aria-describedby`.

## RTL, localization, and accessibility

Use semantic labels, stable IDs, `lang` and `dir` on the owning document or form region. Controls use logical padding and start alignment; native input direction is not forcibly changed because values such as email, URLs, and identifiers may require LTR. Use `dir="auto"` or explicit direction on individual controls when the value's expected script is known.

Focus indicators are visible, controls expose native disabled/invalid semantics, and reduced-motion preferences are respected by disabling the spinner animation. Color tokens are neutral implementation defaults, not an approved national palette. Validate contrast in each consuming theme and perform browser/keyboard/screen-reader checks before claiming WCAG conformance.
