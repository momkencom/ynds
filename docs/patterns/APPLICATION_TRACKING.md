# Application tracking pattern

Use `ApplicationTracking` to show an applicant's reference number, current status, and ordered status history. It is a presentation component only: the responsible institution must supply the authoritative application state and event history.

## Example

```tsx
import { ApplicationTracking } from "@ynds/components";

<ApplicationTracking
  title="متابعة الطلب"
  referenceNumber="CIV-2026-001284"
  referenceLabel="رقم المرجع"
  currentStatus="قيد مراجعة الوثائق"
  currentStatusLabel="الحالة الحالية"
  timelineLabel="مراحل معالجة الطلب"
  completedLabel="مكتمل"
  currentLabel="جارٍ التنفيذ"
  upcomingLabel="قادم"
  attentionLabel="يتطلب إجراء"
  steps={[
    {
      id: "submitted",
      title: "استلام الطلب",
      description: "تم استلام الطلب وإصدار رقم مرجعي.",
      state: "completed",
      dateTime: "2026-12-20T09:30:00+03:00",
      dateLabel: "20 ديسمبر 2026، 9:30 صباحاً",
    },
    {
      id: "review",
      title: "مراجعة الوثائق",
      description: "تتحقق الجهة المختصة من المستندات المرفقة.",
      state: "current",
      dateLabel: "قيد المراجعة",
    },
    {
      id: "decision",
      title: "اعتماد الطلب",
      state: "upcoming",
    },
  ]}
/>
```

## Behavior and accessibility

- The reference number is isolated with `bdi` so mixed-direction identifiers remain readable in Arabic and English interfaces.
- The ordered list preserves the sequence of events. The first step marked `current` exposes `aria-current="step"`; completed, upcoming, and attention states also have visible text labels. Supply unique step IDs and at most one current step.
- The current application status is announced through a polite live region. Do not rely on color or a decorative marker alone to convey state.
- Optional event timestamps use the semantic `time` element and accept ISO 8601 `dateTime` values; localized display text is supplied separately.
- Labels and status text are configurable. Set the owning document or region `lang` and `dir`; styles use logical properties and adapt to narrow viewports.
- Never infer or fabricate application status, timestamps, decisions, or required applicant actions. Populate this component only from the institution's authoritative workflow system.
- The pattern is neutral technical guidance from Momken as technical steward; it does not imply government authorization or official endorsement.
