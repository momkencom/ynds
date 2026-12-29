export const requests = [
  { id: "YNDS-REQ-1042", title: { ar: "مراجعة امتداد الخدمات الرقمية", en: "Digital services extension review" }, institution: { ar: "الجهة التجريبية أ", en: "Demo institution A" }, category: { ar: "امتداد مؤسسي", en: "Institution extension" }, status: "pending", updated: "2026-12-29T08:30:00Z" },
  { id: "YNDS-REQ-1038", title: { ar: "تحديث مكونات النماذج", en: "Form components update" }, institution: { ar: "الجهة التجريبية ب", en: "Demo institution B" }, category: { ar: "مكوّنات", en: "Components" }, status: "review", updated: "2026-12-28T13:15:00Z" },
  { id: "YNDS-REQ-1031", title: { ar: "مراجعة توثيق RTL", en: "RTL documentation review" }, institution: { ar: "الجهة التجريبية ج", en: "Demo institution C" }, category: { ar: "توثيق", en: "Documentation" }, status: "returned", updated: "2026-12-27T10:00:00Z" },
  { id: "YNDS-REQ-1026", title: { ar: "اقتراح نمط تتبع الطلبات", en: "Request tracking pattern proposal" }, institution: { ar: "الجهة التجريبية أ", en: "Demo institution A" }, category: { ar: "أنماط حكومية", en: "Government patterns" }, status: "pending", updated: "2026-12-26T09:45:00Z" },
  { id: "YNDS-REQ-1019", title: { ar: "تحديث دليل الألوان الدلالية", en: "Semantic color guide update" }, institution: { ar: "الجهة التجريبية ب", en: "Demo institution B" }, category: { ar: "معايير", en: "Standards" }, status: "review", updated: "2026-12-25T15:20:00Z" }
];

export const institutions = [
  { id: "DEMO-A", name: { ar: "الجهة التجريبية أ", en: "Demo institution A" }, extensionCount: 4, status: "draft", description: { ar: "مساحة نموذجية لعرض امتدادات مؤسسية معزولة.", en: "A sample workspace for isolated institutional extensions." } },
  { id: "DEMO-B", name: { ar: "الجهة التجريبية ب", en: "Demo institution B" }, extensionCount: 2, status: "review", description: { ar: "بيانات توضيحية لا ترتبط بجهة حكومية حقيقية.", en: "Illustrative data not associated with a real government body." } },
  { id: "DEMO-C", name: { ar: "الجهة التجريبية ج", en: "Demo institution C" }, extensionCount: 1, status: "draft", description: { ar: "مثال على فصل إعدادات الجهة عن النواة المشتركة.", en: "An example of separating institution settings from the shared Core." } }
];

export const auditEvents = [
  { id: "EVT-DEMO-004", action: { ar: "إضافة مقترح مراجعة فنية", en: "Technical review proposal added" }, actor: { ar: "مستخدم تجريبي", en: "Demo user" }, scope: "DEMO-A", timestamp: "2026-12-29T08:30:00Z" },
  { id: "EVT-DEMO-003", action: { ar: "تحديث وصف امتداد مؤسسي", en: "Institution extension description updated" }, actor: { ar: "مراجع تجريبي", en: "Demo reviewer" }, scope: "DEMO-B", timestamp: "2026-12-28T13:15:00Z" },
  { id: "EVT-DEMO-002", action: { ar: "إرسال ملاحظة توثيقية", en: "Documentation note submitted" }, actor: { ar: "مساهم تجريبي", en: "Demo contributor" }, scope: "DEMO-C", timestamp: "2026-12-27T10:00:00Z" },
  { id: "EVT-DEMO-001", action: { ar: "إنشاء مساحة تجريبية", en: "Demo workspace created" }, actor: { ar: "النظام التجريبي", en: "Demo system" }, scope: "PUBLIC-DEMO", timestamp: "2026-12-26T09:00:00Z" }
];

export function filterRequests(items, { query = "", status = "all" } = {}) {
  const normalizedQuery = String(query).normalize("NFKC").trim().toLocaleLowerCase();
  return items.filter((item) => {
    const statusMatches = status === "all" || item.status === status;
    const searchable = [item.id, item.title.ar, item.title.en, item.institution.ar, item.institution.en, item.category.ar, item.category.en]
      .join(" ").normalize("NFKC").toLocaleLowerCase();
    return statusMatches && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
}

export function getDashboardMetrics() {
  return {
    pending: requests.filter((item) => item.status === "pending").length,
    inReview: requests.filter((item) => item.status === "review").length,
    institutions: institutions.length,
    auditEvents: auditEvents.length
  };
}
