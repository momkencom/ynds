import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  formatCurrency,
  formatDate,
  formatList,
  formatNumber,
  getDirection,
  resolveLocale,
} from "../packages/localization/src/index.mjs";

test("locale configuration provides Arabic RTL and English LTR defaults", () => {
  assert.equal(DEFAULT_LOCALE, "ar-YE");
  assert.equal(DEFAULT_CURRENCY, "YER");
  assert.deepEqual(resolveLocale("ar"), { locale: "ar-YE", language: "ar", direction: "rtl" });
  assert.deepEqual(resolveLocale("ar-YE"), { locale: "ar-YE", language: "ar", direction: "rtl" });
  assert.deepEqual(resolveLocale("en-US"), { locale: "en", language: "en", direction: "ltr" });
  assert.equal(getDirection("en"), "ltr");
  assert.equal(getDirection("ar"), "rtl");
});

test("unsupported and malformed locale values fail explicitly", () => {
  assert.throws(() => resolveLocale("fr-FR"), RangeError);
  assert.throws(() => resolveLocale(""), TypeError);
  assert.throws(() => resolveLocale(null), TypeError);
});

test("number and currency formatters validate values and locale options", () => {
  assert.equal(formatNumber(1234.5, { locale: "en" }), "1,234.5");
  assert.match(formatNumber(1234.5, { locale: "ar" }), /[٠-٩]/u);
  assert.match(formatCurrency(125, { locale: "en" }), /YER/u);
  assert.throws(() => formatNumber(Number.NaN), TypeError);
  assert.throws(() => formatCurrency(Infinity), TypeError);
  assert.throws(() => formatCurrency(1, { currency: "US" }), RangeError);
});

test("date formatting uses UTC defaults and rejects timezone-ambiguous or invalid dates", () => {
  assert.equal(formatDate("2026-12-29", { locale: "en" }), "12/29/2026");
  assert.equal(formatDate("2026-12-29T23:30:00-02:00", {
    locale: "en",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }), "12/30/2026");
  assert.throws(() => formatDate("2026-12-29T10:00:00"), RangeError);
  assert.throws(() => formatDate("2026-02-30"), RangeError);
  assert.throws(() => formatDate("not-a-date"), RangeError);
});

test("list formatting uses the selected locale and validates items", () => {
  assert.equal(formatList(["one", "two"], { locale: "en" }), "one and two");
  assert.equal(typeof formatList(["الأول", "الثاني"], { locale: "ar" }), "string");
  assert.throws(() => formatList(["valid", 2]), TypeError);
});
