import test from "node:test";
import assert from "node:assert/strict";
import {
  THEME_CONTRACT,
  ACCESSIBILITY_CONTRAST_THRESHOLDS,
  calculateContrastRatio,
  validateInstitutionTheme,
  createInstitutionThemeCss,
} from "../packages/tokens/src/institution-theme.mjs";

function validTheme(id = "ministry-of-health") {
  const values = {
    "color.surface.canvas": "#ffffff",
    "color.surface.raised": "#ffffff",
    "color.surface.subtle": "#f5f5f5",
    "color.text.primary": "#171717",
    "color.text.secondary": "#525252",
    "color.text.inverse": "#ffffff",
    "color.text.link": "#1d4ed8",
    "color.border.default": "#737373",
    "color.border.strong": "#404040",
    "color.focus.ring": "#1d4ed8",
    "color.action.primary": "#404040",
    "color.action.primary-foreground": "#ffffff",
    "color.action.primary-hover": "#262626",
    "color.feedback.success": "#15803d",
    "color.feedback.warning": "#a16207",
    "color.feedback.danger": "#b91c1c",
    "color.feedback.info": "#1d4ed8",
    "font-family.ui": "system-ui, sans-serif",
    "font-family.arabic": "system-ui, sans-serif",
    "font-family.latin": "system-ui, sans-serif",
    "radius.control": "4px",
    "radius.card": "8px",
    "radius.pill": "9999px",
  };
  return {
    id,
    name: "Example Institution",
    version: "1.0.0",
    theme: Object.fromEntries(THEME_CONTRACT.slots.map((slot) => [slot.name, values[slot.name]])),
    extensions: {
      color: { accent: "#abcdef" },
      dimension: { "sidebar-width": "18rem" },
      number: { "dashboard-columns": 3 },
    },
  };
}

test("institution theme API accepts a complete contract-compliant accessible configuration", () => {
  const result = validateInstitutionTheme(validTheme());
  assert.deepEqual(result, { valid: true, errors: [] });
});

test("contrast calculation returns the WCAG reference ratio for black and white", () => {
  assert.ok(Math.abs(calculateContrastRatio("#000000", "#ffffff") - 21) < 0.001);
  assert.deepEqual(ACCESSIBILITY_CONTRAST_THRESHOLDS, { normalText: 4.5, nonTextUi: 3 });
  assert.equal(Object.isFrozen(ACCESSIBILITY_CONTRAST_THRESHOLDS), true);
});

test("institution theme API emits a scoped selector and institution-specific extension names", () => {
  const css = createInstitutionThemeCss(validTheme());
  assert.ok(css.startsWith('.ynds-theme[data-ynds-institution="ministry-of-health"] {'));
  assert.ok(css.includes("--ynds-theme-color-action-primary: #404040;"));
  assert.ok(css.includes("--ynds-institution-ministry-of-health-color-accent: #abcdef;"));
  assert.ok(css.includes("--ynds-institution-ministry-of-health-dimension-sidebar-width: 18rem;"));
  assert.doesNotMatch(css, /:root|--ynds-control-|--ynds-spacing-|\*\s*\{/u);
});

test("institution themes cannot override protected core properties or unknown semantic roles", () => {
  const config = validTheme();
  config.theme["--ynds-control-text"] = "#000000";
  config.theme["color.unregistered.role"] = "#000000";
  const result = validateInstitutionTheme(config);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("unknown or protected")));
});

test("institution theme API rejects unsafe CSS values and identifiers", () => {
  const unsafeValue = validTheme();
  unsafeValue.theme["color.action.primary"] = "#fff; --ynds-control-text: red";
  const unsafeId = validTheme('ministry"] body { color: red');
  const unsafeFont = validTheme();
  unsafeFont.theme["font-family.arabic"] = "Noto Sans); color: red;/*";
  const unsafeDimension = validTheme();
  unsafeDimension.theme["radius.control"] = "1rem;--ynds-control-text:red";
  const alphaColor = validTheme();
  alphaColor.theme["color.text.primary"] = "#fff8";
  assert.equal(validateInstitutionTheme(unsafeValue).valid, false);
  assert.equal(validateInstitutionTheme(unsafeId).valid, false);
  assert.equal(validateInstitutionTheme(unsafeFont).valid, false);
  assert.equal(validateInstitutionTheme(unsafeDimension).valid, false);
  assert.equal(validateInstitutionTheme(alphaColor).valid, false);
  assert.throws(() => createInstitutionThemeCss(unsafeValue), TypeError);
});

test("required slots, extension groups, and extension limits are enforced", () => {
  const missing = validTheme();
  delete missing.theme["color.text.primary"];
  assert.ok(validateInstitutionTheme(missing).errors.some((error) => error.includes("required slot is missing")));

  const unsupported = validTheme();
  unsupported.extensions.global = { accent: "#abcdef" };
  assert.ok(validateInstitutionTheme(unsupported).errors.some((error) => error.includes("unsupported extension type")));

  const tooMany = validTheme();
  tooMany.extensions.color = Object.fromEntries(Array.from({ length: 51 }, (_, i) => [`slot-${i}`, "#abcdef"]));
  assert.ok(validateInstitutionTheme(tooMany).errors.some((error) => error.includes("maximum of 50")));
});

test("institution CSS outputs remain isolated across institution identifiers", () => {
  const health = createInstitutionThemeCss(validTheme("ministry-of-health"));
  const education = createInstitutionThemeCss(validTheme("ministry-of-education"));
  assert.ok(health.includes('data-ynds-institution="ministry-of-health"'));
  assert.ok(education.includes('data-ynds-institution="ministry-of-education"'));
  assert.ok(!health.includes("ministry-of-education"));
  assert.ok(!education.includes("ministry-of-health"));
});
