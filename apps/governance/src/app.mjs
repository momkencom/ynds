import { auditEvents, filterRequests, getDashboardMetrics, institutions, requests } from "./data.mjs";

const translations = {
  ar: {
    skip: "تجاوز إلى المحتوى", brandSubtitle: "مساحة الحوكمة", preview: "معاينة عامة", workspace: "مساحة العمل", workspaceDescription: "إدارة المساهمات والامتدادات المؤسسية", navigation: "التنقل الرئيسي", overview: "نظرة عامة", requests: "المراجعات الفنية", institutions: "الجهات والامتدادات", audit: "سجل الأحداث", stewardNote: "Momken جهة إشراف تقني فقط، وليست جهة اعتماد حكومي.", demoEnvironment: "بيئة عرض ببيانات اصطناعية", sectionLabel: "الحوكمة التقنية / YNDS", overviewTitle: "نظرة عامة", overviewSubtitle: "ملخص توضيحي لحالة المساهمات والامتدادات المؤسسية.", requestsTitle: "المراجعات الفنية", requestsSubtitle: "قائمة توضيحية لمقترحات المراجعة الفنية.", institutionsTitle: "الجهات والامتدادات", institutionsSubtitle: "مساحات مؤسسية تجريبية معزولة عن النواة المشتركة.", auditTitle: "سجل الأحداث", auditSubtitle: "أمثلة توضيحية على أحداث تدقيق غير محفوظة في قاعدة بيانات.", notConnected: "غير متصل بالخدمات التشغيلية", newRequest: "طلب جديد", demoBannerTitle: "نسخة استعراضية فقط", demoBannerText: "جميع السجلات المعروضة اصطناعية. لا يوجد تسجيل دخول أو اتصال بقاعدة بيانات أو تنفيذ لإجراءات حقيقية.", footerDisclaimer: "معاينة تقنية غير تشغيلية — لا تمثل اعتماداً أو قراراً حكومياً.", metricPending: "بانتظار المراجعة", metricReview: "قيد المراجعة", metricInstitutions: "مساحات تجريبية", metricAudit: "أحداث توضيحية", recentRequests: "أحدث مقترحات المراجعة", recentActivity: "أحدث الأحداث التجريبية", viewAll: "عرض الكل", statusPending: "بانتظار المراجعة", statusReview: "قيد المراجعة", statusReturned: "تحتاج إلى استكمال", statusDraft: "مسودة تجريبية", statusInstitutionReview: "مراجعة تجريبية", requestId: "المعرّف", requestTitle: "المقترح", institution: "الجهة", category: "التصنيف", status: "الحالة", updated: "آخر تحديث", searchLabel: "ابحث في المقترحات", searchPlaceholder: "المعرّف أو العنوان أو الجهة...", statusFilter: "تصفية حسب الحالة", allStatuses: "جميع الحالات", requestCount: "مقترح", emptyRequests: "لا توجد مقترحات مطابقة.", extensionCount: "امتدادات توضيحية", demoOnly: "بيانات تجريبية", noActions: "الإجراءات التشغيلية غير متاحة في هذه المعاينة.", actor: "الفاعل التجريبي", event: "الحدث", scope: "النطاق", timestamp: "التاريخ والوقت", auditNotice: "هذه أمثلة ثابتة وليست سجلاً تدقيقياً دائماً أو غير قابل للتغيير.", institutionNotice: "أسماء الجهات والامتدادات أدناه اصطناعية بالكامل.", openDisabled: "غير متاح في المعاينة", noLiveApproval: "لا توجد موافقات خارجية متصلة", languageLabel: "التبديل إلى الإنجليزية"
  },
  en: {
    skip: "Skip to content", brandSubtitle: "Governance workspace", preview: "Public preview", workspace: "Workspace", workspaceDescription: "Contributions and institutional extensions", navigation: "Primary navigation", overview: "Overview", requests: "Technical reviews", institutions: "Institutions and extensions", audit: "Event log", stewardNote: "Momken is a technical steward only, not a government approval authority.", demoEnvironment: "Synthetic-data demo environment", sectionLabel: "Technical governance / YNDS", overviewTitle: "Overview", overviewSubtitle: "Illustrative status of contributions and institutional extensions.", requestsTitle: "Technical reviews", requestsSubtitle: "A demonstration queue of technical review proposals.", institutionsTitle: "Institutions and extensions", institutionsSubtitle: "Synthetic institutional workspaces isolated from the shared Core.", auditTitle: "Event log", auditSubtitle: "Illustrative audit events that are not persisted in a database.", notConnected: "Operational services not connected", newRequest: "New request", demoBannerTitle: "Demonstration preview only", demoBannerText: "All displayed records are synthetic. There is no sign-in, database connection, or execution of real actions.", footerDisclaimer: "Non-operational technical preview — not a government approval or decision.", metricPending: "Awaiting review", metricReview: "In review", metricInstitutions: "Demo workspaces", metricAudit: "Illustrative events", recentRequests: "Recent review proposals", recentActivity: "Recent demo activity", viewAll: "View all", statusPending: "Awaiting review", statusReview: "In review", statusReturned: "Needs changes", statusDraft: "Demo draft", statusInstitutionReview: "Demo review", requestId: "Reference", requestTitle: "Proposal", institution: "Institution", category: "Category", status: "Status", updated: "Last updated", searchLabel: "Search proposals", searchPlaceholder: "Reference, title, or institution...", statusFilter: "Filter by status", allStatuses: "All statuses", requestCount: "proposals", emptyRequests: "No matching proposals.", extensionCount: "Illustrative extensions", demoOnly: "Demo data", noActions: "Operational actions are unavailable in this preview.", actor: "Demo actor", event: "Event", scope: "Scope", timestamp: "Timestamp", auditNotice: "These are static examples, not a permanent or immutable audit record.", institutionNotice: "All institution and extension names below are synthetic.", openDisabled: "Unavailable in preview", noLiveApproval: "No external approvals connected", languageLabel: "Switch to Arabic"
  }
};

let language = "ar";
let currentView = "overview";
const content = document.getElementById("page-content");
const title = document.getElementById("page-title");
const subtitle = document.getElementById("page-subtitle");
const languageToggle = document.getElementById("language-toggle");
const nav = document.getElementById("primary-nav");

const t = (key) => translations[language][key] ?? key;
const escapeHtml = (value) => String(value).replace(/[&<>"']/gu, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const dateLabel = (value) => new Intl.DateTimeFormat(language === "ar" ? "ar-YE" : "en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(value));
const statusLabel = (status) => ({ pending: t("statusPending"), review: t("statusReview"), returned: t("statusReturned"), draft: t("statusDraft") })[status] ?? status;

function applyLanguage(nextLanguage) {
  language = nextLanguage === "en" ? "en" : "ar";
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (translations[language][key]) element.textContent = translations[language][key];
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    const key = element.dataset.i18nAria;
    if (translations[language][key]) element.setAttribute("aria-label", translations[language][key]);
  });
  languageToggle.textContent = language === "ar" ? "English" : "العربية";
  languageToggle.setAttribute("aria-label", t("languageLabel"));
  renderView();
}

function renderRequestRows(items) {
  if (!items.length) return `<tr><td colspan="6" class="empty-cell">${t("emptyRequests")}</td></tr>`;
  return items.map((item) => `<tr>
    <td><span class="reference-code">${escapeHtml(item.id)}</span></td>
    <td><strong>${escapeHtml(item.title[language])}</strong><small>${escapeHtml(item.category[language])}</small></td>
    <td>${escapeHtml(item.institution[language])}</td>
    <td><span class="status-badge status-${escapeHtml(item.status)}">${escapeHtml(statusLabel(item.status))}</span></td>
    <td>${escapeHtml(dateLabel(item.updated))}</td>
    <td><button class="button button-quiet" type="button" disabled aria-disabled="true">${t("openDisabled")}</button></td>
  </tr>`).join("");
}

function requestTable(items, compact = false) {
  return `<div class="table-wrap"><table><caption>${compact ? t("recentRequests") : t("requestsTitle")}</caption><thead><tr><th scope="col">${t("requestId")}</th><th scope="col">${t("requestTitle")}</th><th scope="col">${t("institution")}</th><th scope="col">${t("status")}</th><th scope="col">${t("updated")}</th>${compact ? "" : `<th scope="col">${t("openDisabled")}</th>`}</tr></thead><tbody>${items.length ? items.map((item) => `<tr><td><span class="reference-code">${escapeHtml(item.id)}</span></td><td><strong>${escapeHtml(item.title[language])}</strong><small>${escapeHtml(item.category[language])}</small></td><td>${escapeHtml(item.institution[language])}</td><td><span class="status-badge status-${escapeHtml(item.status)}">${escapeHtml(statusLabel(item.status))}</span></td><td>${escapeHtml(dateLabel(item.updated))}</td>${compact ? "" : `<td><button class="button button-quiet" type="button" disabled aria-disabled="true">${t("openDisabled")}</button></td>`}</tr>`).join("") : `<tr><td colspan="6" class="empty-cell">${t("emptyRequests")}</td></tr>`}</tbody></table></div>`;
}

function renderOverview() {
  const metrics = getDashboardMetrics();
  const latest = requests.slice(0, 3);
  const activity = auditEvents.slice(0, 3);
  return `<section class="metrics-grid" aria-label="${t("overviewTitle")}">
    <article class="metric-card"><span class="metric-icon metric-blue" aria-hidden="true">▤</span><p>${t("metricPending")}</p><strong>${metrics.pending}</strong><small>${t("demoOnly")}</small></article>
    <article class="metric-card"><span class="metric-icon metric-amber" aria-hidden="true">◷</span><p>${t("metricReview")}</p><strong>${metrics.inReview}</strong><small>${t("demoOnly")}</small></article>
    <article class="metric-card"><span class="metric-icon metric-slate" aria-hidden="true">▦</span><p>${t("metricInstitutions")}</p><strong>${metrics.institutions}</strong><small>${t("demoOnly")}</small></article>
    <article class="metric-card"><span class="metric-icon metric-green" aria-hidden="true">≡</span><p>${t("metricAudit")}</p><strong>${metrics.auditEvents}</strong><small>${t("demoOnly")}</small></article>
  </section>
  <section class="content-grid">
    <article class="panel panel-wide"><div class="panel-heading"><div><p class="eyebrow">QUEUE / DEMO</p><h2>${t("recentRequests")}</h2></div><button class="text-button" type="button" data-go="requests">${t("viewAll")} ←</button></div>${requestTable(latest, true)}</article>
    <article class="panel"><div class="panel-heading"><div><p class="eyebrow">ACTIVITY / DEMO</p><h2>${t("recentActivity")}</h2></div></div><ol class="activity-list">${activity.map((event) => `<li><span class="activity-marker" aria-hidden="true"></span><div><strong>${escapeHtml(event.action[language])}</strong><p>${escapeHtml(event.actor[language])} · ${escapeHtml(event.scope)}</p><time datetime="${escapeHtml(event.timestamp)}">${escapeHtml(dateLabel(event.timestamp))}</time></div></li>`).join("")}</ol></article>
  </section>`;
}

function renderRequests() {
  return `<section class="panel"><div class="panel-heading"><div><p class="eyebrow">REVIEW QUEUE / DEMO</p><h2>${t("requestsTitle")}</h2><p class="panel-description">${t("noActions")}</p></div></div>
    <div class="filters"><div class="field"><label for="request-search">${t("searchLabel")}</label><input id="request-search" type="search" placeholder="${t("searchPlaceholder")}" autocomplete="off"></div><div class="field"><label for="status-filter">${t("statusFilter")}</label><select id="status-filter"><option value="all">${t("allStatuses")}</option><option value="pending">${t("statusPending")}</option><option value="review">${t("statusReview")}</option><option value="returned">${t("statusReturned")}</option></select></div></div>
    <p id="request-count" class="result-count" aria-live="polite"></p><div id="request-table">${requestTable(requests)}</div></section>`;
}

function renderInstitutions() {
  return `<section class="section-stack"><div class="notice-card"><span aria-hidden="true">ⓘ</span><p>${t("institutionNotice")}</p></div><div class="institution-grid">${institutions.map((item) => `<article class="institution-card"><div class="institution-card-top"><span class="institution-mark" aria-hidden="true">${escapeHtml(item.id.slice(-1))}</span><span class="status-badge status-${item.status === "review" ? "review" : "pending"}">${statusLabel(item.status)}</span></div><p class="eyebrow">${escapeHtml(item.id)}</p><h2>${escapeHtml(item.name[language])}</h2><p class="institution-description">${escapeHtml(item.description[language])}</p><div class="institution-meta"><span>${t("extensionCount")}</span><strong>${item.extensionCount}</strong></div><button class="button button-secondary" type="button" disabled aria-disabled="true">${t("openDisabled")}</button></article>`).join("")}</div></section>`;
}

function renderAudit() {
  return `<section class="panel"><div class="panel-heading"><div><p class="eyebrow">AUDIT EVENTS / DEMO</p><h2>${t("auditTitle")}</h2></div></div><div class="notice-card"><span aria-hidden="true">ⓘ</span><p>${t("auditNotice")}</p></div><div class="table-wrap"><table><caption>${t("auditTitle")}</caption><thead><tr><th scope="col">${t("event")}</th><th scope="col">${t("actor")}</th><th scope="col">${t("scope")}</th><th scope="col">${t("timestamp")}</th></tr></thead><tbody>${auditEvents.map((event) => `<tr><td><strong>${escapeHtml(event.action[language])}</strong><small>${escapeHtml(event.id)}</small></td><td>${escapeHtml(event.actor[language])}</td><td><span class="reference-code">${escapeHtml(event.scope)}</span></td><td><time datetime="${escapeHtml(event.timestamp)}">${escapeHtml(dateLabel(event.timestamp))}</time></td></tr>`).join("")}</tbody></table></div></section>`;
}

function bindRequestFilters() {
  const search = document.getElementById("request-search");
  const status = document.getElementById("status-filter");
  const table = document.getElementById("request-table");
  const count = document.getElementById("request-count");
  if (!search || !status || !table || !count) return;
  const update = () => {
    const filtered = filterRequests(requests, { query: search.value, status: status.value });
    table.innerHTML = requestTable(filtered);
    count.textContent = `${filtered.length} ${t("requestCount")}`;
  };
  search.addEventListener("input", update);
  status.addEventListener("change", update);
  update();
}

function renderView() {
  const page = {
    overview: ["overviewTitle", "overviewSubtitle", renderOverview],
    requests: ["requestsTitle", "requestsSubtitle", renderRequests],
    institutions: ["institutionsTitle", "institutionsSubtitle", renderInstitutions],
    audit: ["auditTitle", "auditSubtitle", renderAudit]
  }[currentView] ?? ["overviewTitle", "overviewSubtitle", renderOverview];
  title.textContent = t(page[0]);
  subtitle.textContent = t(page[1]);
  content.innerHTML = page[2]();
  nav.querySelectorAll("button[data-view]").forEach((button) => {
    if (button.dataset.view === currentView) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (currentView === "requests") bindRequestFilters();
  content.querySelectorAll("[data-go]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.go)));
}

function setView(view) {
  if (!["overview", "requests", "institutions", "audit"].includes(view)) return;
  currentView = view;
  renderView();
  title.scrollIntoView({ block: "nearest" });
}

nav.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-view]");
  if (button) setView(button.dataset.view);
});
languageToggle.addEventListener("click", () => applyLanguage(language === "ar" ? "en" : "ar"));
document.getElementById("nav-request-count").textContent = String(requests.filter((item) => item.status === "pending").length);
applyLanguage("ar");
