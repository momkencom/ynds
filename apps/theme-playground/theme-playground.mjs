const colorPattern = /^#(?:[\da-f]{3}|[\da-f]{6})$/iu;
const idPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;
const fontPattern = /^[a-z\d\s,_'"-]+$/iu;
const dimensionPattern = /^(?:0|(?:\d+(?:\.\d+)?)(?:px|rem|em|%|vh|vw))$/u;

function validValue(type, value) {
  if (type === "color") return typeof value === "string" && colorPattern.test(value);
  if (type === "font-family") return typeof value === "string" && value.length > 0 && value.length <= 256 && fontPattern.test(value);
  if (type === "dimension") return value === 0 || (typeof value === "string" && dimensionPattern.test(value));
  if (type === "number") return typeof value === "number" && Number.isFinite(value);
  return false;
}

function rgb(hex) {
  const raw = hex.slice(1);
  const value = raw.length === 3 ? [...raw].map((c) => c + c).join("") : raw;
  return [0, 2, 4].map((i) => Number.parseInt(value.slice(i, i + 2), 16));
}
function luminance(channels) {
  const linear = (channel) => { const n = channel / 255; return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; };
  return .2126 * linear(channels[0]) + .7152 * linear(channels[1]) + .0722 * linear(channels[2]);
}
export function calculateContrastRatio(foreground, background) {
  if (!colorPattern.test(foreground) || !colorPattern.test(background)) throw new TypeError("Contrast requires opaque hexadecimal colors.");
  const a = luminance(rgb(foreground)); const b = luminance(rgb(background));
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}

const textRoles = ["color.text.primary", "color.text.secondary", "color.text.link", "color.feedback.success", "color.feedback.warning", "color.feedback.danger", "color.feedback.info"];
const uiRoles = ["color.border.default", "color.border.strong", "color.focus.ring"];
const surfaces = ["color.surface.canvas", "color.surface.raised", "color.surface.subtle"];
export function getContrastIssues(theme) {
  const issues = [];
  const check = (fg, bg, minimum) => { const ratio = calculateContrastRatio(theme[fg], theme[bg]); if (ratio < minimum) issues.push({ foreground: fg, background: bg, ratio, minimum }); };
  for (const fg of textRoles) for (const bg of surfaces) check(fg, bg, 4.5);
  for (const fg of uiRoles) for (const bg of surfaces) check(fg, bg, 3);
  for (const fg of ["color.action.primary", "color.action.primary-hover"]) check(fg, "color.surface.canvas", 3);
  for (const fg of ["color.action.primary-foreground", "color.text.inverse"]) for (const bg of ["color.action.primary", "color.action.primary-hover"]) check(fg, bg, 4.5);
  return issues;
}

export function validatePlaygroundTheme(config, contract) {
  const errors = [];
  if (!config || typeof config !== "object" || Array.isArray(config)) return { valid: false, errors: ["Configuration must be an object."] };
  if (typeof config.id !== "string" || config.id.length > 64 || !idPattern.test(config.id)) errors.push("id: use lowercase kebab-case (maximum 64 characters)");
  if (typeof config.name !== "string" || !config.name.trim() || config.name.length > 120) errors.push("name: expected a non-empty label of at most 120 characters");
  if (typeof config.version !== "string" || !/^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/iu.test(config.version)) errors.push("version: expected semantic versioning");
  if (!config.theme || typeof config.theme !== "object" || Array.isArray(config.theme)) return { valid: false, errors: [...errors, "theme: expected an object"] };
  const slots = new Map(contract.slots.map((slot) => [slot.name, slot]));
  for (const key of Object.keys(config.theme)) if (!slots.has(key)) errors.push(`theme.${key}: unknown or protected slot`);
  for (const slot of contract.slots) {
    if (!Object.hasOwn(config.theme, slot.name)) { if (slot.required) errors.push(`theme.${slot.name}: required slot is missing`); continue; }
    if (!validValue(slot.type, config.theme[slot.name])) errors.push(`theme.${slot.name}: invalid ${slot.type} value`);
  }
  const colors = contract.slots.filter((slot) => slot.type === "color");
  if (colors.every((slot) => validValue("color", config.theme[slot.name]))) {
    for (const issue of getContrastIssues(config.theme)) errors.push(`accessibility: ${issue.foreground} on ${issue.background} is ${issue.ratio.toFixed(2)}:1; minimum ${issue.minimum}:1`);
  }
  return { valid: errors.length === 0, errors };
}

export function createPlaygroundCss(config, contract) {
  const result = validatePlaygroundTheme(config, contract);
  if (!result.valid) throw new TypeError(`Invalid theme: ${result.errors.join("; ")}`);
  const declarations = contract.slots.map((slot) => `  ${slot.property}: ${config.theme[slot.name]};`);
  return `.ynds-theme[data-ynds-institution="${config.id}"] {\n${declarations.join("\n")}\n}\n`;
}

export function createThemeConfig(id, name, theme) {
  return { id, name, version: "1.0.0", theme };
}
