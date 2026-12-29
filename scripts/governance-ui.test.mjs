import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { auditEvents, filterRequests, getDashboardMetrics, institutions, requests } from "../apps/governance/src/data.mjs";

const html = await readFile(new URL("../apps/governance/src/index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../apps/governance/src/styles.css", import.meta.url), "utf8");
const app = await readFile(new URL("../apps/governance/src/app.mjs", import.meta.url), "utf8");

test("governance preview uses synthetic fixtures only", () => {
  assert.ok(requests.length >= 4);
  assert.ok(institutions.length >= 3);
  assert.ok(auditEvents.length >= 3);
  assert.ok(requests.every(({ id }) => id.startsWith("YNDS-REQ-")));
  assert.ok(institutions.every(({ id, name }) => id.startsWith("DEMO-") && /demo|تجريبية/iu.test(`${name.ar} ${name.en}`)));
  assert.ok(auditEvents.every(({ id }) => id.startsWith("EVT-DEMO-")));
});

test("request filters match IDs, bilingual titles, institutions, and status", () => {
  assert.equal(filterRequests(requests, { query: "1042" }).length, 1);
  assert.equal(filterRequests(requests, { query: "Digital services" }).length, 1);
  assert.equal(filterRequests(requests, { query: "الجهة التجريبية أ" }).length, 2);
  assert.equal(filterRequests(requests, { status: "pending" }).length, 2);
  assert.equal(filterRequests(requests, { query: "not found" }).length, 0);
});

test("dashboard metrics are derived from fixtures, not hard-coded", () => {
  const metrics = getDashboardMetrics();
  assert.equal(metrics.pending, requests.filter((item) => item.status === "pending").length);
  assert.equal(metrics.inReview, requests.filter((item) => item.status === "review").length);
  assert.equal(metrics.institutions, institutions.length);
  assert.equal(metrics.auditEvents, auditEvents.length);
});

test("governance preview is Arabic-first and exposes accessible page landmarks", () => {
  assert.match(html, /<html lang="ar" dir="rtl">/u);
  assert.match(html, /class="skip-link" href="#main"/u);
  assert.match(html, /<main id="main"/u);
  assert.match(html, /aria-live="polite"/u);
  assert.match(html, /data-view="requests"/u);
  assert.match(html, /demoBannerText/u);
});

test("governance preview supports responsive layouts and reduced motion", () => {
  assert.match(css, /@media \(max-width: 70rem\)/u);
  assert.match(css, /@media \(max-width: 54rem\)/u);
  assert.match(css, /@media \(max-width: 38rem\)/u);
  assert.match(css, /:focus-visible/u);
  assert.match(css, /prefers-reduced-motion: reduce/u);
});

test("preview contains no live service endpoints or credential collection", () => {
  assert.doesNotMatch(app, /fetch\s*\(|XMLHttpRequest|localStorage|sessionStorage/u);
  assert.doesNotMatch(html, /type="password"|autocomplete="current-password"/u);
  assert.match(app, /Operational actions are unavailable|noActions/u);
});
