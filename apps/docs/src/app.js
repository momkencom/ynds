(() => {
  const translations = {
    ar: {
      skipLink: "تجاوز إلى المحتوى", brandSubtitle: "بوابة التوثيق", browseLabel: "تصفّح التوثيق", storybookLabel: "استكشف المكوّنات",
      searchRegion: "البحث والتصفية", categoryNav: "تصنيفات الوثائق", breadcrumb: "مسار التنقل",
      governanceNote: "Momken جهة إشراف تقني، ولا تمثل هذه الوثائق اعتماداً حكومياً رسمياً.", portalTitle: "بوابة توثيق YNDS",
      portalDescription: "مرجع تقني مشترك لبناء خدمات رقمية حكومية عربية أولاً، مع دعم RTL وLTR.", searchLabel: "ابحث في التوثيق",
      searchPlaceholder: "ابحث عن معيار أو مكوّن أو نمط...", categoryLabel: "التصنيف", allCategories: "جميع التصنيفات",
      resultsHeading: "الوثائق", results: "وثيقة", noResults: "لا توجد نتائج مطابقة. جرّب كلمات بحث أخرى.",
      sourceNote: "لا تتوفر ترجمة عربية لهذه الوثيقة بعد؛ يُعرض النص الإنجليزي الأصلي.", sourceLink: "فتح ملف المصدر على GitHub",
      backToCatalog: "العودة إلى فهرس الوثائق", catalogue: "التوثيق", footerNote: "توثيق تقني مفتوح للمراجعة والمساهمة."
    },
    en: {
      skipLink: "Skip to content", brandSubtitle: "Documentation portal", browseLabel: "Browse documentation", storybookLabel: "Explore components",
      searchRegion: "Search and filters", categoryNav: "Documentation categories", breadcrumb: "Breadcrumb",
      governanceNote: "Momken is the technical steward; this documentation does not represent official government approval.",
      portalTitle: "YNDS documentation", portalDescription: "A shared technical reference for Arabic-first public digital services with RTL and LTR support.",
      searchLabel: "Search documentation", searchPlaceholder: "Search standards, components, or patterns...", categoryLabel: "Category",
      allCategories: "All categories", resultsHeading: "Documents", results: "documents", noResults: "No matching documents. Try another search term.",
      sourceNote: "This article is shown in its original English source.", sourceLink: "Open source file on GitHub",
      backToCatalog: "Back to documentation index", catalogue: "Documentation", footerNote: "Open technical documentation for review and contribution."
    }
  };

  const normalize = (value) => String(value ?? "").normalize("NFKC").trim().toLocaleLowerCase();
  const page = document.body.dataset.page;
  const articleSlug = document.body.dataset.articleSlug;
  const basePath = page === "article" ? "../" : "./";
  const searchInput = document.getElementById("search-input");
  const categoryFilter = document.getElementById("category-filter");
  const resultsList = document.getElementById("results-list");
  const resultCount = document.getElementById("result-count");
  const emptyState = document.getElementById("empty-state");
  const categoryNav = document.getElementById("category-nav");
  const languageToggle = document.getElementById("language-toggle");
  let documents = [];
  let categories = {};
  let language = "ar";

  try { const savedLanguage = localStorage.getItem("ynds-docs-language"); if (savedLanguage === "ar" || savedLanguage === "en") language = savedLanguage; } catch {}
  function setText(element, value) { if (element) element.textContent = value; }

  function applyLanguage(nextLanguage) {
    language = nextLanguage === "en" ? "en" : "ar";
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    if (page === "index") document.title = `${translations[language].portalTitle} | YNDS`;
    const copy = translations[language];
    document.querySelectorAll("[data-i18n]").forEach((element) => { const key = element.dataset.i18n; if (copy[key]) element.textContent = copy[key]; });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => { const key = element.dataset.i18nAriaLabel; if (copy[key]) element.setAttribute("aria-label", copy[key]); });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => { const key = element.dataset.i18nPlaceholder; if (copy[key]) element.setAttribute("placeholder", copy[key]); });
    if (languageToggle) {
      languageToggle.textContent = language === "ar" ? "English" : "العربية";
      languageToggle.setAttribute("aria-label", language === "ar" ? "Switch to English" : "التبديل إلى العربية");
      languageToggle.setAttribute("lang", language === "ar" ? "en" : "ar");
    }
    renderCategoryControls();
    if (page === "article") renderArticle();
    if (page === "index") renderResults();
    try { localStorage.setItem("ynds-docs-language", language); } catch {}
  }

  function renderCategoryControls() {
    if (categoryFilter) {
      const selected = new URLSearchParams(location.search).get("category") || categoryFilter.value || "all";
      categoryFilter.replaceChildren();
      const allOption = document.createElement("option"); allOption.value = "all"; allOption.textContent = translations[language].allCategories; categoryFilter.append(allOption);
      Object.entries(categories).forEach(([key, labels]) => { const option = document.createElement("option"); option.value = key; option.textContent = labels[language]; categoryFilter.append(option); });
      categoryFilter.value = Object.hasOwn(categories, selected) || selected === "all" ? selected : "all";
    }
    if (categoryNav) {
      categoryNav.replaceChildren();
      const links = [["all", translations[language].allCategories], ...Object.entries(categories).map(([key, labels]) => [key, labels[language]])];
      const selected = new URLSearchParams(location.search).get("category") || "all";
      links.forEach(([key, label]) => { const link = document.createElement("a"); link.href = key === "all" ? "./index.html" : `?category=${encodeURIComponent(key)}`; link.textContent = label; if (key === selected) link.setAttribute("aria-current", "page"); categoryNav.append(link); });
    }
  }

  function renderResults() {
    if (!resultsList || !searchInput || !categoryFilter) return;
    const query = normalize(searchInput.value); const category = categoryFilter.value || "all";
    const filtered = documents.filter((item) => (category === "all" || item.category === category) && (!query || normalize(item.searchText).includes(query)));
    resultCount.textContent = `${filtered.length} ${translations[language].results}`;
    resultsList.replaceChildren(); emptyState.hidden = filtered.length !== 0;
    filtered.forEach((item) => {
      const listItem = document.createElement("li"); const link = document.createElement("a"); link.className = "result-card"; link.href = `./articles/${item.slug}.html`;
      const categoryLabel = document.createElement("span"); categoryLabel.className = "result-category"; categoryLabel.textContent = categories[item.category]?.[language] ?? item.category;
      const title = document.createElement("strong"); title.textContent = item.title[language];
      const summary = document.createElement("p"); summary.textContent = item.summary[language];
      link.append(categoryLabel, title, summary); listItem.append(link); resultsList.append(listItem);
    });
  }

  function renderArticle() {
    const item = documents.find((documentItem) => documentItem.slug === articleSlug); if (!item) return;
    setText(document.getElementById("article-title"), item.title[language]);
    setText(document.getElementById("article-summary"), item.summary[language]);
    setText(document.getElementById("article-category"), categories[item.category]?.[language] ?? item.category);
    setText(document.getElementById("article-category-eyebrow"), categories[item.category]?.[language] ?? "YNDS");
    const sourceLink = document.getElementById("source-link"); if (sourceLink) sourceLink.href = item.sourceUrl;
    const arabicBody = document.getElementById("article-body-ar"); const englishBody = document.getElementById("article-body-en");
    const sourceNote = document.getElementById("source-note");
    const showArabic = language === "ar" && item.hasArabicBody === true;
    if (arabicBody) arabicBody.hidden = !showArabic;
    if (englishBody) englishBody.hidden = language === "ar" && showArabic;
    if (sourceNote) sourceNote.hidden = language !== "ar" || showArabic;
    document.title = `${item.title[language]} | YNDS`;
    const description = document.querySelector('meta[name="description"]'); if (description) description.content = item.summary[language];
  }

  languageToggle?.addEventListener("click", () => applyLanguage(language === "ar" ? "en" : "ar"));
  searchInput?.addEventListener("input", renderResults);
  categoryFilter?.addEventListener("change", () => {
    const url = new URL(location.href); if (categoryFilter.value === "all") url.searchParams.delete("category"); else url.searchParams.set("category", categoryFilter.value);
    history.replaceState(null, "", url.toString()); renderCategoryControls(); renderResults();
  });

  fetch(`${basePath}search-index.json`).then((response) => { if (!response.ok) throw new Error("Documentation index could not be loaded"); return response.json(); })
    .then((data) => { documents = data.documents; categories = data.categories; renderCategoryControls(); applyLanguage(language); })
    .catch(() => { if (resultCount) resultCount.textContent = language === "ar" ? "تعذّر تحميل فهرس الوثائق." : "The documentation index could not be loaded."; });
})();
