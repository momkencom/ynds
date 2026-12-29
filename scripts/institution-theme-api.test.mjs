import test from "node:test";
import assert from "node:assert/strict";
import {
  THEME_CONTRACT,
  validateInstitutionTheme,
  createInstitutionThemeCss,
} from "../packages/tokens/src/institution-theme.mjs";

function validTheme(id = "ministry-of-health") {
  const values = {
    color: "#123456",
    "font-family": "system-ui, sans-serif",
    dimension: "4px",
  };
  return {
    id,
    name: "Example Institution",
    version: "1.0.0",
    theme: Object.fromEntries(THEME_CONTRACT.slots.map((slot) => [slot.name, values[slot.type]])),
    extensions: {
      color: { accent: "#abcdef" },
      dimension: { "sidebar-width": "18rem" },
      number: { "dashboard-columns": 3 },
    },
  };
}

test("institution theme API accepts a complete contract-compliant configuration", () => {
  const result = validateInstitutionTheme(validTheme());
  assert.deepEqual(result, { valid: true, errors: [] });
});

test("institution theme API emits a scoped selector and institution-specific extension names", () => {
  const css = createInstitutionThemeCss(validTheme());
  assert.ok(css.startsWith('.ynds-theme[data-ynds-institution="ministry-of-health"] {'));
  assert.ok(css.includes("--ynds-theme-color-action-primary: #123456;"));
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
  assert.ok(result.errors.some((error) => error.includes("unsupported slot") || error.includes("unknown or protected")));
});

test("institution theme API rejects unsafe CSS values and identifiers", () => {
  const unsafeValue = validTheme();
  unsafeValue.theme["color.action.primary"] = "#fff; --ynds-control-text: red";
  const unsafeId = validTheme('ministry"] body { color: red');
  const unsafeFont = validTheme();
  unsafeFont.theme["font-family.arabic"] = "Noto Sans); color: red;/*";
  const unsafeDimension = validTheme();
  unsafeDimension.theme["radius.control"] = "1rem;--ynds-control-text:red";
  assert.equal(validateInstitutionTheme(unsafeValue).valid, false);
  assert.equal(validateInstitutionTheme(unsafeId).valid, false);
  assert.equal(validateInstitutionTheme(unsafeFont).valid, false);
  assert.equal(validateInstitutionTheme(unsafeDimension).valid, false);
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
