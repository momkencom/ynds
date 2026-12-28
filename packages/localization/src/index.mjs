export const DEFAULT_LOCALE = "ar-YE";
export const DEFAULT_CURRENCY = "YER";

const LOCALE_CONFIG = Object.freeze({
  "ar-YE": Object.freeze({ locale: "ar-YE", language: "ar", direction: "rtl" }),
  en: Object.freeze({ locale: "en", language: "en", direction: "ltr" }),
});

const LOCALE_ALIASES = new Map([
  ["ar", "ar-YE"],
  ["ar-ye", "ar-YE"],
  ["en", "en"],
  ["en-us", "en"],
]);

export function resolveLocale(locale = DEFAULT_LOCALE) {
  if (typeof locale !== "string" || locale.trim() === "") {
    throw new TypeError("locale must be a non-empty string");
  }

  const resolved = LOCALE_ALIASES.get(locale.trim().toLowerCase());
  if (!resolved) throw new RangeError(`Unsupported YNDS locale: ${locale}`);
  return LOCALE_CONFIG[resolved];
}

export function getDirection(locale = DEFAULT_LOCALE) {
  return resolveLocale(locale).direction;
}

function assertFiniteNumber(value, name = "value") {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`);
  }
}

function getDate(value) {
  if (!(value instanceof Date) && typeof value !== "string" && typeof value !== "number") {
    throw new TypeError("date must be a Date, ISO date string, or timestamp");
  }

  if (typeof value === "string") {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (dateOnly) {
      const [, year, month, day] = dateOnly;
      const normalized = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
      if (normalized.getUTCFullYear() !== Number(year) ||
          normalized.getUTCMonth() !== Number(month) - 1 ||
          normalized.getUTCDate() !== Number(day)) {
        throw new RangeError("date-only string is not a valid calendar date");
      }
    } else if (!/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)) {
      throw new RangeError("date strings must be date-only ISO or include an explicit timezone");
    }
  }

  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError("date is invalid");
  return date;
}

export function formatNumber(value, { locale = DEFAULT_LOCALE, ...options } = {}) {
  assertFiniteNumber(value);
  const { locale: intlLocale } = resolveLocale(locale);
  return new Intl.NumberFormat(intlLocale, options).format(value);
}

export function formatCurrency(value, {
  locale = DEFAULT_LOCALE,
  currency = DEFAULT_CURRENCY,
  ...options
} = {}) {
  assertFiniteNumber(value);
  if (typeof currency !== "string" || !/^[A-Za-z]{3}$/.test(currency)) {
    throw new RangeError("currency must be a three-letter ISO 4217 code");
  }
  const { locale: intlLocale } = resolveLocale(locale);
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: currency.toUpperCase(),
    currencyDisplay: "code",
    ...options,
  }).format(value);
}

export function formatDate(value, { locale = DEFAULT_LOCALE, ...options } = {}) {
  const date = getDate(value);
  const { locale: intlLocale } = resolveLocale(locale);
  return new Intl.DateTimeFormat(intlLocale, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "UTC",
    ...options,
  }).format(date);
}

export function formatList(items, {
  locale = DEFAULT_LOCALE,
  type = "conjunction",
  style = "long",
} = {}) {
  if (!Array.isArray(items) || items.some((item) => typeof item !== "string")) {
    throw new TypeError("items must be an array of strings");
  }
  const { locale: intlLocale } = resolveLocale(locale);
  return new Intl.ListFormat(intlLocale, { type, style }).format(items);
}
