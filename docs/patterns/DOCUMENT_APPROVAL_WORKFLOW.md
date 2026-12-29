# Document review and approval workflow patterns

YNDS provides three complementary presentation patterns for institution-owned document and approval processes: document review status, approval steps, and an activity history. These components do not store files, make decisions, route tasks, or enforce business rules.

## Document review list

```tsx
import { DocumentReviewList } from "@ynds/components";

<DocumentReviewList
  title="المستندات المطلوبة"
  missingLabel="مطلوب"
  submittedLabel="تم الإرسال"
  reviewingLabel="قيد المراجعة"
  acceptedLabel="مقبول"
  rejectedLabel="يتطلب التعديل"
  documents={[
    {
      id: "identity",
      title: "إثبات الهوية",
      description: "نسخة واضحة وسارية من وثيقة الهوية.",
      filename: "identity-card.pdf",
      status: "accepted",
      dateTime: "2026-12-20T09:30:00+03:00",
      dateLabel: "20 ديسمبر 2026",
    },
    {
      id: "proof",
      title: "إثبات العنوان",
      status: "reviewing",
    },
    {
      id: "form",
      title: "نموذج الطلب",
      status: "missing",
    },
  ]}
/>
```

Supported document states: `missing`, `submitted`, `reviewing`, `accepted`, and `rejected`. Each document may supply a localized status label, filename, timestamp, and an application-owned action slot.

## Approval workflow

```tsx
import { ApprovalWorkflow } from "@ynds/components";

<ApprovalWorkflow
  title="مسار الاعتماد"
  approvedLabel="تمت الموافقة"
  currentLabel="بانتظار القرار"
  pendingLabel="قادم"
  returnedLabel="أُعيد للتعديل"
  rejectedLabel="مرفوض"
  steps={[
    { id: "clerk", title: "مراجعة الموظف", role: "موظف الاستقبال", status: "approved", dateTime: "2026-12-20T09:30:00+03:00" },
    { id: "manager", title: "اعتماد المدير", role: "مدير الإدارة", status: "current" },
    { id: "director", title: "المصادقة النهائية", role: "الجهة المختصة", status: "pending" },
  ]}
/>
```

Approval states are `approved`, `current`, `pending`, `returned`, and `rejected`. The first current step is marked with `aria-current="step"`; state is also communicated through visible text.

## Activity history

```tsx
import { ActivityLog } from "@ynds/components";

<ActivityLog
  title="سجل الإجراءات"
  entries={[
    {
      id: "created",
      actor: "نظام الخدمات",
      action: "استلم الطلب",
      description: "تم إنشاء رقم مرجعي للطلب.",
      dateTime: "2026-12-20T09:30:00+03:00",
      dateLabel: "20 ديسمبر 2026، 9:30 صباحاً",
    },
  ]}
/>
```

Entries are rendered in the supplied order. Pass newest-first or oldest-first consistently with the surrounding workflow's convention.

## Accessibility, localization, and governance

- Each pattern uses semantic sections, headings, and ordered/unordered lists. Timestamps use `time` with an ISO 8601 `dateTime` value and a separately localized display label.
- Status text is visible; color and decorative timeline markers are supplementary only.
- Set `lang` and `dir` on the owning document or region. Components use logical CSS properties and responsive layouts; filenames and mixed-direction identifiers should remain isolated with bidi controls.
- Use unique stable IDs for list items and no more than one current step per workflow.
- Institutions are authoritative for document requirements, review outcomes, approver identity, workflow order, and activity records. Never fabricate an approval or document status.
- These components are neutral technical guidance from Momken as technical steward; they do not imply government authorization or official endorsement.
