import test from "node:test";
import assert from "node:assert/strict";
import {
  ACCESSIBILITY_CONTRAST_THRESHOLDS,
  getThemeAccessibilityIssues,
  validateInstitutionTheme,
} from "../packages/tokens/src/institution-theme.mjs";
import { THEME_CONTRACT } from "../packages/tokens/src/institution-theme.mjs";

function accessibleColors() {
  return {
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
  };
}

function themeWithColors(colors) {
  const values = {
    ...colors,
    "font-family.ui": "system-ui, sans-serif",
    "font-family.arabic": "system-ui, sans-serif",
    "font-family.latin": "system-ui, sans-serif",
    "radius.control": "4px",
    "radius.card": "8px",
    "radius.pill": "9999px",
  };
  return {
    id: "ministry-of-health",
    name: "Example Institution",
    version: "1.0.0",
    theme: Object.fromEntries(THEME_CONTRACT.slots.map((slot) => [slot.name, values[slot.name]])),
  };
}

test("text and status colors below 4.5:1 are rejected", () => {
  const colors = accessibleColors();
  colors["color.text.primary"] = "#aaaaaa";
  const result = validateInstitutionTheme(themeWithColors(colors));
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("color.text.primary on color.surface.canvas")));
  assert.ok(result.errors.some((error) => error.includes("minimum is 4.5:1")));
});

test("feedback status colors below 4.5:1 are rejected", () => {
  const colors = accessibleColors();
  colors["color.feedback.warning"] = "#aaaaaa";
  const result = validateInstitutionTheme(themeWithColors(colors));
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("color.feedback.warning on color.surface.canvas")));
});

test("focus, border, and action boundaries below 3:1 are rejected", () => {
  const colors = accessibleColors();
  colors["color.focus.ring"] = "#eeeeee";
  const result = validateInstitutionTheme(themeWithColors(colors));
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("color.focus.ring on color.surface.canvas")));
  assert.ok(result.errors.some((error) => error.includes("minimum is 3:1")));
});

test("primary action foreground contrast is enforced for normal and hover states", () => {
  const colors = accessibleColors();
  colors["color.action.primary-foreground"] = "#666666";
  const result = validateInstitutionTheme(themeWithColors(colors));
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("color.action.primary-foreground on color.action.primary")));
});

test("institutions cannot lower the fixed contrast thresholds through configuration", () => {
  assert.deepEqual(ACCESSIBILITY_CONTRAST_THRESHOLDS, { normalText: 4.5, nonTextUi: 3 });
  const config = themeWithColors(accessibleColors());
  config.accessibility = { normalText: 1, nonTextUi: 1 };
  const result = validateInstitutionTheme(config);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("config.accessibility: unsupported property")));
});

test("contrast helper reports no issues for the baseline implementation theme", () => {
  assert.deepEqual(getThemeAccessibilityIssues(accessibleColors()), []);
});

test("dark institution themes remain valid with distinct dark surfaces and accessible actions", () => {
  const colors = {
    "color.surface.canvas": "#111827",
    "color.surface.raised": "#1f2937",
    "color.surface.subtle": "#374151",
    "color.text.primary": "#f9fafb",
    "color.text.secondary": "#d1d5db",
    "color.text.inverse": "#ffffff",
    "color.text.link": "#93c5fd",
    "color.border.default": "#9ca3af",
    "color.border.strong": "#d1d5db",
    "color.focus.ring": "#93c5fd",
    "color.action.primary": "#2563eb",
    "color.action.primary-foreground": "#ffffff",
    "color.action.primary-hover": "#2f5fe3",
    "color.feedback.success": "#4ade80",
    "color.feedback.warning": "#fbbf24",
    "color.feedback.danger": "#fca5a5",
    "color.feedback.info": "#93c5fd",
  };
  const result = validateInstitutionTheme(themeWithColors(colors));
  assert.deepEqual(result, { valid: true, errors: [] });
});
