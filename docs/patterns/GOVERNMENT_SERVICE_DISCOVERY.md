# Government service discovery pattern

YNDS provides reusable presentation patterns for public-service discovery and service information. These components are presentation primitives: the consuming institution remains responsible for authoritative service data, eligibility rules, fees, processing times, availability, authentication, routing, and application submission.

## Service catalogue

Use `ServiceCatalog` to present a searchable list of services with a category filter. The component performs client-side filtering over each service's title, description, category, and optional keywords.

```tsx
import { ServiceCatalog } from "@ynds/components";

const services = [
  {
    id: "birth-certificate",
    title: "إصدار شهادة ميلاد",
    description: "تقديم طلب للحصول على شهادة ميلاد.",
    category: "الأحوال المدنية",
    href: "/services/birth-certificate",
    keywords: ["شهادة", "ميلاد", "وثائق"],
  },
  {
    id: "business-license",
    title: "إصدار ترخيص مزاولة نشاط",
    description: "التعرّف على متطلبات ترخيص الأنشطة التجارية.",
    category: "الأعمال",
    href: "/services/business-license",
    keywords: ["تجارة", "ترخيص"],
  },
];

<ServiceCatalog
  services={services}
  title="الخدمات الحكومية"
  viewServiceLabel="عرض تفاصيل الخدمة"
  searchLabel="ابحث عن خدمة"
  searchPlaceholder="اسم الخدمة أو كلمة مفتاحية"
  categoryLabel="تصنيف الخدمة"
  allCategoriesLabel="جميع التصنيفات"
  resultsLabel="خدمة"
  emptyTitle="لا توجد خدمات مطابقة"
  emptyDescription="جرّب تعديل كلمات البحث أو التصنيف."
/>
```

### Catalogue behavior

- Search is case-insensitive and applies Unicode NFKC normalization; it searches title, description, category, and keywords.
- Category filtering is combined with text search. The default category is all categories.
- Search and category controls have visible labels and stable generated IDs.
- Result counts are announced through a polite live region.
- Service links use ordinary anchors so applications can supply their own routes and navigation behavior.
- Layout uses CSS logical properties and responsive grid breakpoints; the component inherits the surrounding `lang` and `dir`.

## Service detail

Use `ServiceDetail` for a consistent service-information page. The component supplies the page heading, summary, optional category, optional metadata, titled content sections, and an optional primary action slot.

```tsx
import { Button, ServiceDetail } from "@ynds/components";

<ServiceDetail
  title="إصدار شهادة ميلاد"
  summary="خدمة تتيح طلب إصدار شهادة ميلاد وفق متطلبات الجهة المختصة."
  category="الأحوال المدنية"
  metadata={[
    { label: "مدة الإنجاز", value: "3 أيام عمل" },
    { label: "رسوم الخدمة", value: "تُحددها الجهة المختصة" },
  ]}
  sections={[
    { title: "المتطلبات", content: <ul><li>إثبات الهوية</li><li>بيانات واقعة الميلاد</li></ul> },
    { title: "خطوات التقديم", content: <ol><li>تعبئة الطلب</li><li>إرفاق الوثائق</li><li>متابعة الطلب</li></ol> },
  ]}
  action={<Button>ابدأ الطلب</Button>}
/>
```

## Content governance and accessibility

- Display only service data confirmed by the responsible institution. Do not invent fees, timelines, eligibility, legal requirements, or availability.
- Keep catalogue labels, empty-state text, category names, and service content localizable by the consuming application.
- Set `lang` and `dir` on the owning document or region. YNDS styles use logical layout properties and inherit direction.
- Preserve heading order, visible form labels, semantic lists, and keyboard focus indicators.
- The action slot is supplied by the consuming application; this pattern does not implement submission, authentication, payment, or workflow logic.
- These patterns are neutral implementation guidance from Momken as technical steward; they do not imply government authorization or official national endorsement.
