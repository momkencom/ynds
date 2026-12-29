import { readFile } from "node:fs/promises";

const rawContract = JSON.parse(
  await readFile(new URL("./theme-contract.json", import.meta.url), "utf8"),
);

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

export const THEME_CONTRACT = deepFreeze(rawContract);

const slotsByName = new Map(THEME_CONTRACT.slots.map((slot) => [slot.name, slot]));
const idPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;
const extensionNamePattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;
const versionPattern = /^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/iu;
const extensionTypes = new Set(["color", "dimension", "font-family", "number"]);
const allowedConfigKeys = new Set(["id", "name", "version", "theme", "extensions"]);
export const ACCESSIBILITY_CONTRAST_THRESHOLDS = Object.freeze({
  normalText: 4.5,
  nonTextUi: 3,
});

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function validateValue(type, value) {
  if (type === "color") {
    return typeof value === "string"
      && /^#(?:[\da-f]{3}|[\da-f]{6})$/iu.test(value);
  }

  if (type === "font-family") {
    return typeof value === "string"
      && value.length > 0
      && value.length <= 256
      && /^[a-z\d\s,_'"-]+$/iu.test(value);
  }

  if (type === "dimension") {
    if (value === 0) return true;
    return typeof value === "string"
      && /^(?:0|(?:\d+(?:\.\d+)?)(?:px|rem|em|%|vh|vw))$/u.test(value);
  }

  if (type === "number") {
    return typeof value === "number" && Number.isFinite(value);
  }

  return false;
}


function parseOpaqueHexColor(value) {
  const hex = value.slice(1);
  const normalized = hex.length === 3
    ? [...hex].map((character) => character + character).join("")
    : hex;
  return [0, 2, 4].map((offset) => Number.parseInt(normalized.slice(offset, offset + 2), 16));
}

function relativeLuminance([red, green, blue]) {
  const linearize = (channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linearize(red) + 0.7152 * linearize(green) + 0.0722 * linearize(blue);
}

export function calculateContrastRatio(foreground, background) {
  if (!validateValue("color", foreground) || !validateValue("color", background)) {
    throw new TypeError("Contrast calculation requires opaque hexadecimal colors.");
  }
  const foregroundLuminance = relativeLuminance(parseOpaqueHexColor(foreground));
  const backgroundLuminance = relativeLuminance(parseOpaqueHexColor(background));
  const lighter = Math.max(foregroundLuminance, backgroundLuminance);
  const darker = Math.min(foregroundLuminance, backgroundLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getThemeAccessibilityIssues(theme) {
  if (!isPlainObject(theme)) return [];
  const colorSlots = THEME_CONTRACT.slots.filter((slot) => slot.type === "color");
  if (!colorSlots.every((slot) => validateValue("color", theme[slot.name]))) return [];

  const issues = [];
  const surfaces = ["color.surface.canvas", "color.surface.raised", "color.surface.subtle"];
  const textForegrounds = [
    "color.text.primary",
    "color.text.secondary",
    "color.text.link",
    "color.feedback.success",
    "color.feedback.warning",
    "color.feedback.danger",
    "color.feedback.info",
  ];
  const uiForegrounds = [
    "color.border.default",
    "color.border.strong",
    "color.focus.ring",
  ];
  const actionBoundaries = ["color.action.primary", "color.action.primary-hover"];
  const actionForegrounds = ["color.action.primary-foreground", "color.text.inverse"];
  const actionBackgrounds = ["color.action.primary", "color.action.primary-hover"];

  const check = (foregroundName, backgroundName, minimum) => {
    const ratio = calculateContrastRatio(theme[foregroundName], theme[backgroundName]);
    if (ratio < minimum) {
      issues.push(
        `accessibility: ${foregroundName} on ${backgroundName} is ${ratio.toFixed(2)}:1; minimum is ${minimum}:1`,
      );
    }
  };

  for (const foreground of textForegrounds) {
    for (const background of surfaces) {
      check(foreground, background, ACCESSIBILITY_CONTRAST_THRESHOLDS.normalText);
    }
  }
  for (const foreground of uiForegrounds) {
    for (const background of surfaces) {
      check(foreground, background, ACCESSIBILITY_CONTRAST_THRESHOLDS.nonTextUi);
    }
  }
  for (const foreground of actionBoundaries) {
    check(foreground, "color.surface.canvas", ACCESSIBILITY_CONTRAST_THRESHOLDS.nonTextUi);
  }
  for (const foreground of actionForegrounds) {
    for (const background of actionBackgrounds) {
      check(foreground, background, ACCESSIBILITY_CONTRAST_THRESHOLDS.normalText);
    }
  }

  return issues;
}

/**
 * Validate an institution theme configuration against the shared YNDS contract.
 * Every required semantic slot must be supplied. Extension values are emitted only
 * under the institution-specific --ynds-institution-{id}-* namespace.
 */
export function validateInstitutionTheme(config) {
  const errors = [];

  if (!isPlainObject(config)) {
    return { valid: false, errors: ["config: expected a plain object"] };
  }

  for (const key of Object.keys(config)) {
    if (!allowedConfigKeys.has(key)) errors.push(`config.${key}: unsupported property`);
  }

  if (typeof config.id !== "string" || config.id.length > 64 || !idPattern.test(config.id)) {
    errors.push("id: use a lowercase kebab-case identifier (maximum 64 characters)");
  }

  if (typeof config.name !== "string" || config.name.trim().length === 0 || config.name.length > 120) {
    errors.push("name: expected a non-empty label of at most 120 characters");
  }

  if (typeof config.version !== "string" || !versionPattern.test(config.version)) {
    errors.push("version: expected a semantic version such as 1.0.0");
  }

  if (!isPlainObject(config.theme)) {
    errors.push("theme: expected an object keyed by registered semantic slot names");
  } else {
    for (const name of Object.keys(config.theme)) {
      if (!slotsByName.has(name)) {
        errors.push(`theme.${name}: unknown or protected slot; use a registered theme role`);
      }
    }

    for (const slot of THEME_CONTRACT.slots) {
      if (!Object.hasOwn(config.theme, slot.name)) {
        if (slot.required) errors.push(`theme.${slot.name}: required slot is missing`);
        continue;
      }
      if (!validateValue(slot.type, config.theme[slot.name])) {
        errors.push(`theme.${slot.name}: invalid ${slot.type} value`);
      }
    }

    const colorSlots = THEME_CONTRACT.slots.filter((slot) => slot.type === "color");
    if (colorSlots.every((slot) => validateValue("color", config.theme[slot.name]))) {
      errors.push(...getThemeAccessibilityIssues(config.theme));
    }
  }

  const extensions = config.extensions ?? {};
  if (!isPlainObject(extensions)) {
    errors.push("extensions: expected an object grouped by supported value type");
  } else {
    let extensionCount = 0;
    for (const [type, values] of Object.entries(extensions)) {
      if (!extensionTypes.has(type)) {
        errors.push(`extensions.${type}: unsupported extension type`);
        continue;
      }
      if (!isPlainObject(values)) {
        errors.push(`extensions.${type}: expected an object of named values`);
        continue;
      }

      for (const [name, value] of Object.entries(values)) {
        extensionCount += 1;
        if (!extensionNamePattern.test(name)) {
          errors.push(`extensions.${type}.${name}: use a lowercase kebab-case name`);
          continue;
        }
        if (!validateValue(type, value)) {
          errors.push(`extensions.${type}.${name}: invalid ${type} value`);
        }
      }
    }
    if (extensionCount > 50) errors.push("extensions: maximum of 50 extension slots per institution");
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Create deterministic, institution-scoped CSS after validating the configuration.
 * The output never writes global selectors or protected core properties.
 */
export function createInstitutionThemeCss(config) {
  const result = validateInstitutionTheme(config);
  if (!result.valid) {
    throw new TypeError(`Invalid institution theme: ${result.errors.join("; ")}`);
  }

  const declarations = [];
  for (const slot of THEME_CONTRACT.slots) {
    declarations.push(`  ${slot.property}: ${config.theme[slot.name]};`);
  }

  const extensions = config.extensions ?? {};
  for (const type of [...Object.keys(extensions)].sort()) {
    const values = extensions[type];
    for (const name of Object.keys(values).sort()) {
      declarations.push(`  --ynds-institution-${config.id}-${type}-${name}: ${values[name]};`);
    }
  }

  return `.ynds-theme[data-ynds-institution="${config.id}"] {\n${declarations.join("\n")}\n}\n`;
}
