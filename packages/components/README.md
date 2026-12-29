# YNDS React components — foundational controls

Framework components for buttons, text fields, selection controls, feedback, overlays, navigation, data display, and field validation. The consuming application must provide React; this private workspace package intentionally does not pin or install an application React version.

## Import

```tsx
import {
  Button, Input, Textarea, FieldError, Select, Checkbox, RadioGroup, Radio,
  Switch, Combobox, Alert, Toast, Dialog, Drawer, Tooltip, ConfirmDialog,
  Header, Footer, Sidebar, Breadcrumb, Tabs, MobileNavigation,
  DataTable, Pagination, Badge, EmptyState, Skeleton, Statistic,
} from "@ynds/components";
import "@ynds/tokens/dist/tokens.css";
import "@ynds/tokens/src/theme.css";
import "@ynds/components/src/components.css";
```

Import generated tokens, then the scoped theme adapter, then component styles. Apply `ynds-theme` to the application or institution boundary and set only registered `--ynds-theme-*` inputs. Typography and RTL foundations may be imported at the application boundary.

## Data display examples

```tsx
<DataTable
  caption="طلبات الخدمات"
  columns={[{ key: "reference", label: "رقم الطلب" }, { key: "status", label: "الحالة" }]}
  rows={[{ reference: "REQ-1001", status: "قيد المراجعة" }]}
  emptyLabel="لا توجد طلبات"
/>
<Pagination
  currentPage={2}
  totalPages={8}
  onPageChange={setPage}
  label="التنقل بين صفحات الطلبات"
  previousLabel="السابق"
  nextLabel="التالي"
  previousAriaLabel="الانتقال إلى الصفحة السابقة"
  nextAriaLabel="الانتقال إلى الصفحة التالية"
/>
<Badge variant="success">مكتمل</Badge>
<EmptyState title="لا توجد نتائج" description="جرّب تغيير معايير البحث." />
<Skeleton variant="rectangular" width="100%" height="8rem" />
<Statistic label="الطلبات المكتملة" value="1,248" change="+8%" trend="up" />
```

## Data display API

- `DataTable`: semantic table with caption, column headers, row values/renderers, and an empty label; wide tables scroll horizontally on narrow screens. Provide stable unique `rowKey` values when rows can be reordered.
- `Pagination`: bounded previous/next controls with a current-page indicator. The parent owns page state and data loading. Supply `previousAriaLabel` and `nextAriaLabel` alongside localized visible labels for Arabic or other locales; `label` names the navigation landmark.
- `Badge`: neutral, info, success, warning, and danger status variants.
- `EmptyState`: labelled section with heading, optional description, and optional action.
- `Skeleton`: text, circular, or rectangular visual placeholder hidden from assistive technology; provide a separate status message when loading context matters.
- `Statistic`: description-list semantics for label, value, and optional trend/change.

## RTL, localization, and accessibility

Use semantic labels, stable IDs, `lang` and `dir` on the owning document or region. Table cells and navigation use logical alignment. Format dates, numbers, and currency with the localization utilities rather than embedding locale-specific formatting in these primitives. Avoid using color alone to communicate a status.

Color values are neutral implementation defaults, not an approved national palette. Validate contrast in each consuming theme and perform browser/keyboard/screen-reader checks before claiming WCAG conformance.


## Government service patterns

```tsx
import { ServiceCatalog, ServiceDetail, Button } from "@ynds/components";

<ServiceCatalog
  services={[
    {
      id: "civil-record",
      title: "إصدار وثيقة مدنية",
      description: "التقديم للحصول على وثيقة مدنية.",
      category: "الأحوال المدنية",
      href: "/services/civil-record",
      keywords: ["وثيقة", "سجل"],
    },
  ]}
  searchLabel="ابحث عن خدمة"
  categoryLabel="التصنيف"
  allCategoriesLabel="جميع التصنيفات"
  resultsLabel="خدمة"
/>

<ServiceDetail
  title="إصدار وثيقة مدنية"
  summary="ملخص واضح للخدمة وشروطها الأساسية."
  metadata={[{ label: "مدة الإنجاز", value: "حسب الجهة" }]}
  sections={[{ title: "المتطلبات", content: <ul><li>إثبات الهوية</li></ul> }]}
  action={<Button>ابدأ الطلب</Button>}
/>
```

- `ServiceCatalog` filters service title, description, category, and keywords; labels and empty-state content are configurable for localization.
- `ServiceDetail` provides a semantic page heading, summary, optional metadata, titled sections, and an action slot.
- Both patterns inherit document `lang` and `dir`; styles use logical properties and responsive grids.
- These components do not provide authoritative service data, eligibility decisions, fees, submission, authentication, or payment workflows. The responsible institution owns those functions and all service facts.


## Government application tracking

```tsx
import { ApplicationTracking } from "@ynds/components";

<ApplicationTracking
  title="متابعة الطلب"
  referenceNumber="CIV-2026-001284"
  referenceLabel="رقم المرجع"
  currentStatus="قيد مراجعة الوثائق"
  currentStatusLabel="الحالة الحالية"
  completedLabel="مكتمل"
  currentLabel="جارٍ التنفيذ"
  upcomingLabel="قادم"
  attentionLabel="يتطلب إجراء"
  steps={[
    { id: "submitted", title: "استلام الطلب", state: "completed", dateTime: "2026-12-20T09:30:00+03:00", dateLabel: "20 ديسمبر 2026" },
    { id: "review", title: "مراجعة الوثائق", state: "current" },
    { id: "decision", title: "اعتماد الطلب", state: "upcoming" },
  ]}
/>
```

- `ApplicationTracking` displays a reference number, live current-status text, and an ordered timeline with completed/current/upcoming/attention states.
- The current step uses `aria-current="step"`; every state also has visible text, not color alone.
- The institution supplies authoritative status events and timestamps. The component does not retrieve or change application data.
- Localize labels and set the owning document's `lang` and `dir`; the layout uses logical CSS properties.


## Document review and approval workflows

```tsx
import { DocumentReviewList, ApprovalWorkflow, ActivityLog } from "@ynds/components";

<DocumentReviewList
  title="المستندات المطلوبة"
  documents={[
    { id: "identity", title: "إثبات الهوية", filename: "identity.pdf", status: "accepted" },
    { id: "address", title: "إثبات العنوان", status: "reviewing" },
  ]}
/>

<ApprovalWorkflow
  title="مسار الاعتماد"
  steps={[
    { id: "review", title: "مراجعة الموظف", role: "موظف مختص", status: "approved" },
    { id: "manager", title: "اعتماد المدير", role: "مدير الإدارة", status: "current" },
    { id: "final", title: "المصادقة النهائية", status: "pending" },
  ]}
/>

<ActivityLog
  title="سجل الإجراءات"
  entries={[
    { id: "created", actor: "نظام الخدمات", action: "استلم الطلب", dateTime: "2026-12-20T09:30:00+03:00" },
  ]}
/>
```

- `DocumentReviewList` supports missing, submitted, reviewing, accepted, and rejected document states.
- `ApprovalWorkflow` presents ordered approval stages and a current step; `ActivityLog` presents institution-supplied activity records.
- All status labels are visible text and can be localized. The components do not store files, decide outcomes, or execute approvals.
- The responsible institution owns document requirements, approval rules, actor identities, and event history.
