# YNDS React components — foundational controls

Framework components for buttons, text fields, selection controls, feedback, overlays, and field validation. The consuming application must provide React; this private workspace package intentionally does not pin or install an application React version.

## Import

```tsx
import {
  Button, Input, Textarea, FieldError, Select, Checkbox, RadioGroup, Radio,
  Switch, Combobox, Alert, Toast, Dialog, Drawer, Tooltip, ConfirmDialog,
} from "@ynds/components";
import "@ynds/components/src/components.css";
```

Import generated tokens before component styles. Typography and RTL foundations may be imported at the application boundary.

## Examples

```tsx
<Alert variant="success" role="status">تم حفظ البيانات</Alert>
<Toast duration={5000} onDismiss={dismissToast}>اكتملت العملية</Toast>
<Dialog open={dialogOpen} aria-labelledby="dialog-title" onClose={closeDialog}>
  <h2 id="dialog-title">تفاصيل الطلب</h2>
  <p>محتوى النافذة</p>
</Dialog>
<Drawer open={drawerOpen} title="التفاصيل" onClose={closeDrawer}>
  محتوى اللوحة الجانبية
</Drawer>
<Tooltip content="معلومة توضيحية"><button type="button">مساعدة</button></Tooltip>
<ConfirmDialog open={confirmOpen} title="تأكيد الحذف" description="لا يمكن التراجع عن هذا الإجراء."
  danger onConfirm={deleteItem} onCancel={closeConfirm} />
```

## API and behavior

- `Alert`: info, success, warning, and danger variants; defaults to a polite status region. Use `role="alert"` for urgent announcements.
- `Toast`: polite status by default; assertive announcements are opt-in. It stays visible unless a positive `duration` and `onDismiss` callback are both provided.
- `Dialog`: controlled native HTML dialog. Uses `showModal()` while open and forwards the dialog ref. Supply an accessible name (for example `aria-labelledby`).
- `Drawer`: controlled modal side panel built on the native dialog lifecycle; supports logical start/end placement and a visible close control.
- `Tooltip`: associates its content through `aria-describedby` and can be revealed on keyboard focus or pointer hover. The wrapper is keyboard focusable.
- `ConfirmDialog`: confirmation flow built on Dialog with explicit Confirm and Cancel actions.
- Selection and input APIs are documented above in the same package; preserve native labels, names, values, and validation associations.

## RTL, localization, and accessibility

Use semantic labels, stable IDs, `lang` and `dir` on the owning document or form region. Layout uses logical properties for inline placement. Native dialog behavior provides browser-managed modal focus handling; always test in supported browsers. Tooltips supplement rather than replace visible labels or essential instructions. Do not auto-dismiss important or error messages. Reduced-motion preferences disable the loading spinner animation.

Color values are neutral implementation defaults, not an approved national palette. Validate contrast in each consuming theme and perform browser/keyboard/screen-reader checks before claiming WCAG conformance.
