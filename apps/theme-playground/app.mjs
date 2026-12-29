import { createPlaygroundCss, createThemeConfig, getContrastIssues, validatePlaygroundTheme } from "./theme-playground.mjs";

const $ = (id) => document.getElementById(id);
const defaults = {
  "color.surface.canvas":"#ffffff","color.surface.raised":"#ffffff","color.surface.subtle":"#f5f5f5",
  "color.text.primary":"#171717","color.text.secondary":"#525252","color.text.inverse":"#ffffff","color.text.link":"#1d4ed8",
  "color.border.default":"#737373","color.border.strong":"#404040","color.focus.ring":"#1d4ed8",
  "color.action.primary":"#404040","color.action.primary-foreground":"#ffffff","color.action.primary-hover":"#262626",
  "color.feedback.success":"#15803d","color.feedback.warning":"#a16207","color.feedback.danger":"#b91c1c","color.feedback.info":"#1d4ed8",
  "font-family.ui":"system-ui, sans-serif","font-family.arabic":"system-ui, sans-serif","font-family.latin":"system-ui, sans-serif",
  "radius.control":"4px","radius.card":"8px","radius.pill":"9999px"
};
const groups = [
  { key:"surface", ar:"الأسطح", en:"Surfaces", names:["color.surface.canvas","color.surface.raised","color.surface.subtle"] },
  { key:"text", ar:"النصوص", en:"Text", names:["color.text.primary","color.text.secondary","color.text.inverse","color.text.link"] },
  { key:"border", ar:"الحدود والتركيز", en:"Borders and focus", names:["color.border.default","color.border.strong","color.focus.ring"] },
  { key:"action", ar:"الإجراءات", en:"Actions", names:["color.action.primary","color.action.primary-foreground","color.action.primary-hover"] },
  { key:"feedback", ar:"حالات النظام", en:"Feedback", names:["color.feedback.success","color.feedback.warning","color.feedback.danger","color.feedback.info"] },
  { key:"typography", ar:"الخطوط", en:"Typography", names:["font-family.ui","font-family.arabic","font-family.latin"] },
  { key:"radius", ar:"الزوايا", en:"Corner radius", names:["radius.control","radius.card","radius.pill"] }
];
let contract; let language = "ar"; let direction = "rtl"; let dark = false; let config;
const labels = {
  "color.surface.canvas":["خلفية الصفحة","Page canvas"],"color.surface.raised":["سطح البطاقات","Raised surface"],"color.surface.subtle":["سطح ثانوي","Subtle surface"],
  "color.text.primary":["النص الأساسي","Primary text"],"color.text.secondary":["النص الثانوي","Secondary text"],"color.text.inverse":["النص المعكوس","Inverse text"],"color.text.link":["لون الروابط","Link text"],
  "color.border.default":["الحد الافتراضي","Default border"],"color.border.strong":["الحد البارز","Strong border"],"color.focus.ring":["مؤشر التركيز","Focus ring"],
  "color.action.primary":["الإجراء الأساسي","Primary action"],"color.action.primary-foreground":["نص الإجراء","Action foreground"],"color.action.primary-hover":["الإجراء عند المرور","Action hover"],
  "color.feedback.success":["نجاح","Success"],"color.feedback.warning":["تحذير","Warning"],"color.feedback.danger":["خطر","Danger"],"color.feedback.info":["معلومات","Information"],
  "font-family.ui":["خط الواجهة","UI font stack"],"font-family.arabic":["خط العربية","Arabic font stack"],"font-family.latin":["خط اللاتينية","Latin font stack"],
  "radius.control":["استدارة الحقول","Control radius"],"radius.card":["استدارة البطاقات","Card radius"],"radius.pill":["استدارة الحبوب","Pill radius"]
};
function setLanguage(next) {
  language = next; document.documentElement.lang = next === "ar" ? "ar" : "en"; document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-ar][data-en]").forEach((node) => { node.textContent = node.dataset[next]; });
  $("language-toggle").textContent = next === "ar" ? "English" : "العربية";
  $("institution-id").parentElement.firstElementChild.textContent = next === "ar" ? "معرّف المؤسسة" : "Institution ID";
  $("institution-name").parentElement.firstElementChild.textContent = next === "ar" ? "اسم المؤسسة" : "Institution name";
  renderControls();
}
function renderControls() {
  const host = $("slot-groups"); host.replaceChildren();
  for (const group of groups) {
    const fieldset = document.createElement("fieldset"); fieldset.className = "slot-group";
    const legend = document.createElement("legend"); legend.textContent = group[language]; fieldset.append(legend);
    const grid = document.createElement("div"); grid.className = "slot-grid";
    for (const name of group.names) {
      const slot = contract.slots.find((item) => item.name === name); if (!slot) continue;
      const wrap = document.createElement("div"); wrap.className = "slot-control";
      const label = document.createElement("label"); const id = `slot-${name.replaceAll(".","-")}`; label.htmlFor = id; label.textContent = labels[name][language];
      if (slot.type === "color") {
        const line = document.createElement("div"); line.className = "color-input";
        const input = document.createElement("input"); input.type = "color"; input.id = id; input.value = defaults[name]; input.dataset.slot = name; input.setAttribute("aria-label", labels[name][language]);
        const value = document.createElement("code"); value.id = `${id}-value`; value.textContent = defaults[name];
        input.addEventListener("input", () => { value.textContent = input.value; update(); }); line.append(input,value); wrap.append(label,line);
      } else {
        const input = document.createElement("input"); input.type = "text"; input.id = id; input.value = defaults[name]; input.dataset.slot = name; input.dir = "ltr"; input.autocomplete = "off"; input.addEventListener("input", update); wrap.append(label,input);
      }
      const hint = document.createElement("small"); hint.textContent = slot.purpose; wrap.append(hint); grid.append(wrap);
    }
    fieldset.append(grid); host.append(fieldset);
  }
}
function readTheme() { return Object.fromEntries([...document.querySelectorAll("[data-slot]")].map((input) => [input.dataset.slot, input.type === "number" ? Number(input.value) : input.value])); }
function update() {
  if (!contract) return;
  const theme = readTheme(); const id = $("institution-id").value; const name = $("institution-name").value;
  config = createThemeConfig(id,name,theme);
  const result = validatePlaygroundTheme(config,contract); const preview = $("theme-preview");
  preview.dataset.yndsInstitution = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u.test(id) ? id : "invalid-preview";
  for (const slot of contract.slots) if (Object.hasOwn(theme,slot.name) && (slot.type === "color" ? /^#(?:[\da-f]{3}|[\da-f]{6})$/iu.test(theme[slot.name]) : slot.type === "dimension" ? /^(?:0|(?:\d+(?:\.\d+)?)(?:px|rem|em|%|vh|vw))$/u.test(theme[slot.name]) : slot.type === "font-family" ? /^[a-z\d\s,_'"-]+$/iu.test(theme[slot.name]) : false)) preview.style.setProperty(slot.property,theme[slot.name]);
  const issues = result.errors.filter((error) => error.startsWith("accessibility:"));
  const syntax = result.errors.filter((error) => !error.startsWith("accessibility:"));
  const list = $("contrast-results"); list.replaceChildren();
  const contrastIssues = getContrastIssues(theme);
  for (const issue of contrastIssues) { const li = document.createElement("li"); li.className = "fail"; li.textContent = `${labels[issue.foreground]?.[language] ?? issue.foreground} / ${labels[issue.background]?.[language] ?? issue.background}: ${issue.ratio.toFixed(2)}:1 (min ${issue.minimum}:1)`; list.append(li); }
  if (!contrastIssues.length) { const li = document.createElement("li"); li.className = "pass"; li.textContent = language === "ar" ? "اجتازت أزواج التباين المحددة في العقد." : "All contract-defined contrast pairs pass."; list.append(li); }
  $("contrast-count").textContent = `${contrastIssues.length} ${language === "ar" ? "مخالفة" : "issues"}`;
  const status = $("editor-status"); status.textContent = syntax.length ? syntax.join(" · ") : issues.length ? (language === "ar" ? `توجد ${issues.length} مشكلة تباين. صحّحها قبل التصدير.` : `${issues.length} contrast issues. Fix them before export.`) : (language === "ar" ? "الإعداد صالح وفق الفحوص المحددة ويمكن تصديره." : "Configuration passes the defined checks and can be exported.");
  status.dataset.state = result.valid ? "valid" : "invalid";
  for (const id of ["export-json","export-css","copy-css"]) $(id).disabled = !result.valid;
}
function download(filename,content,type) { const blob = new Blob([content],{type}); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url); }
function exportCss() { return createPlaygroundCss(config,contract); }
$("language-toggle").addEventListener("click",() => setLanguage(language === "ar" ? "en" : "ar"));
$("direction-toggle").addEventListener("click",() => { direction = direction === "rtl" ? "ltr" : "rtl"; $("theme-preview").dir = direction; $("theme-preview").lang = direction === "rtl" ? "ar" : "en"; $("direction-toggle").textContent = direction.toUpperCase(); });
$("mode-toggle").addEventListener("click",() => { dark = !dark; if (dark) { const map = {"color.surface.canvas":"#171717","color.surface.raised":"#262626","color.surface.subtle":"#333333","color.text.primary":"#ffffff","color.text.secondary":"#e5e5e5","color.text.inverse":"#ffffff","color.text.link":"#93c5fd","color.border.default":"#a3a3a3","color.border.strong":"#d4d4d4","color.focus.ring":"#93c5fd","color.action.primary":"#404040","color.action.primary-foreground":"#ffffff","color.action.primary-hover":"#525252","color.feedback.success":"#86efac","color.feedback.warning":"#fde047","color.feedback.danger":"#fca5a5","color.feedback.info":"#93c5fd"}; for (const [name,value] of Object.entries(map)) { const input = document.querySelector(`[data-slot="${name}"]`); if (input) { input.value = value; input.dispatchEvent(new Event("input",{bubbles:true})); } } } else { for (const [name,value] of Object.entries(defaults)) { const input = document.querySelector(`[data-slot="${name}"]`); if (input) { input.value = value; input.dispatchEvent(new Event("input",{bubbles:true})); } } } $("mode-toggle").textContent = dark ? "Dark" : "Light"; update(); });
$("reset-button").addEventListener("click",() => { for (const [name,value] of Object.entries(defaults)) { const input = document.querySelector(`[data-slot="${name}"]`); if (input) { input.value = value; input.dispatchEvent(new Event("input",{bubbles:true})); } } $("institution-id").value = "example-institution"; $("institution-name").value = "Example Institution"; dark = false; $("mode-toggle").textContent = "Light"; update(); });
$("institution-id").addEventListener("input",update); $("institution-name").addEventListener("input",update);
$("export-json").addEventListener("click",() => download(`${config.id}.theme.json`,JSON.stringify(config,null,2)+"\n","application/json"));
$("export-css").addEventListener("click",() => download(`${config.id}.theme.css`,exportCss(),"text/css"));
$("copy-css").addEventListener("click",async () => { try { await navigator.clipboard.writeText(exportCss()); $("editor-status").textContent = language === "ar" ? "تم نسخ CSS." : "CSS copied."; } catch { $("editor-status").textContent = language === "ar" ? "تعذر النسخ؛ استخدم تصدير CSS." : "Clipboard unavailable; use Export CSS."; } });

try { const response = await fetch("./theme-contract.json"); if (!response.ok) throw new Error(`Theme contract request failed: ${response.status}`); contract = await response.json(); renderControls(); update(); } catch (error) { $("slot-groups").textContent = language === "ar" ? "تعذر تحميل عقد السمات. أعد تحميل الصفحة أو راجع ملفات النشر." : "Could not load the theme contract. Reload or inspect the deployment artifacts."; $("editor-status").textContent = error.message; }
