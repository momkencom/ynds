# YNDS React components — foundational controls

Framework components for buttons, text fields, selection controls, feedback, overlays, navigation, and field validation. The consuming application must provide React; this private workspace package intentionally does not pin or install an application React version.

## Import

```tsx
import {
  Button, Input, Textarea, FieldError, Select, Checkbox, RadioGroup, Radio,
  Switch, Combobox, Alert, Toast, Dialog, Drawer, Tooltip, ConfirmDialog,
  Header, Footer, Sidebar, Breadcrumb, Tabs, MobileNavigation,
} from "@ynds/components";
import "@ynds/components/src/components.css";
```

Import generated tokens before component styles. Typography and RTL foundations may be imported at the application boundary.

## Examples

```tsx
<Header><strong>بوابة الخدمات</strong><nav aria-label="رئيسي">...</nav></Header>
<Breadcrumb items={[{ label: "الرئيسية", href: "/" }, { label: "الخدمات" }]} />
<Tabs dir="rtl" items={[
  { key: "overview", label: "نظرة عامة", content: <p>ملخص</p> },
  { key: "details", label: "التفاصيل", content: <p>بيانات الخدمة</p> },
]} />
<Sidebar label="التنقل الرئيسي"><a href="/services">الخدمات</a></Sidebar>
<MobileNavigation label="التنقل للجوال"><a href="/">الرئيسية</a></MobileNavigation>
<Footer>© بوابة الخدمات</Footer>
```

## API and behavior

- `Header` / `Footer`: semantic page landmarks that accept native HTML attributes.
- `Sidebar` / `MobileNavigation`: labelled navigation landmarks; responsive visibility is controlled by component CSS.
- `Breadcrumb`: labelled breadcrumb navigation with an ordered list and `aria-current="page"` on the final item.
- `Tabs`: controlled or uncontrolled tabs with tablist/tab/tabpanel semantics, disabled-item handling, Home/End, and direction-aware horizontal arrow-key navigation. Set `dir="rtl"` for Arabic layouts.
- `Alert`, `Toast`, `Dialog`, `Drawer`, `Tooltip`, and `ConfirmDialog` are documented in the feedback and overlay section.

## RTL, localization, and accessibility

Use semantic labels, stable IDs, `lang` and `dir` on the owning document or region. Navigation layout uses logical properties; breadcrumb separators are direction-aware. Tabs reverse horizontal arrow-key movement in RTL. The mobile navigation is a responsive overflow row and is hidden at wider viewports by default.

Color values are neutral implementation defaults, not an approved national palette. Validate contrast in each consuming theme and perform browser/keyboard/screen-reader checks before claiming WCAG conformance.
