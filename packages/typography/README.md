# YNDS bilingual typography primitives

Framework-neutral CSS primitives for Arabic and English content. The package deliberately does not bundle or select a font family.

## Installation

Import generated design tokens first, then typography primitives:

    @import "@ynds/tokens/dist/tokens.css";
    @import "@ynds/tokens/src/theme.css";
    @import "@ynds/typography/src/typography.css";

Use repository-relative paths if packages are not yet published.

## Usage

    <main class="ynds-theme ynds-typography" lang="ar" dir="rtl">
      <h1 class="ynds-heading-1">الخدمات الحكومية الرقمية</h1>
      <p class="ynds-type-body">محتوى عربي واضح وقابل للقراءة.</p>
      <p lang="en" dir="ltr">English content can be embedded with its own language and direction.</p>
      <p>رقم المعاملة: <bdi dir="ltr">YN-2026-00125</bdi></p>
    </main>

## Primitives

- .ynds-typography: script-aware base text styles.
- .ynds-type-caption, .ynds-type-body-sm, .ynds-type-body, .ynds-type-body-lg, .ynds-type-label.
- .ynds-type-title-sm, .ynds-type-title, .ynds-type-title-lg.
- .ynds-heading-1, .ynds-heading-2, .ynds-heading-3: visual roles; pair with semantically correct HTML heading elements.
- .ynds-prose: readable content measure, paragraph rhythm, and inline code isolation.

## Font configuration

Set the registered theme input slots on the `.ynds-theme` boundary; the adapter maps them to protected typography outputs:

    .institution-theme.ynds-theme {
      --ynds-theme-font-family-ui: system-ui, sans-serif;
      --ynds-theme-font-family-arabic: var(--ynds-theme-font-family-ui);
      --ynds-theme-font-family-latin: var(--ynds-theme-font-family-ui);
    }

No named font is selected by YNDS. A font proposal must pass the licensing, glyph coverage, Arabic shaping, diacritic, browser, zoom, and assistive-technology review in the typography standard. Do not add unlicensed font files.

## Direction and accessibility

Set lang and dir on the document or content boundary. Font selection follows language metadata, not page direction. Use semantic bdi for embedded identifiers and preserve DOM heading order. Avoid forced tracking on Arabic text. Test text resizing, 200% zoom, narrow viewports, and representative real-device rendering; CSS primitives alone do not establish WCAG conformance.
