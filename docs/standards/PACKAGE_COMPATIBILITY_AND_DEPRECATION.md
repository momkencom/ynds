# Package compatibility, support, and deprecation policy

## Status and authority

This is the YNDS repository's technical compatibility policy maintained by Momken as technical steward. It is not a statutory rule, national procurement requirement, official government standard, or statement of government endorsement. Any future national adoption requires approval from the duly empowered national governing body.

All current YNDS packages are private and at version `0.1.0`. Their APIs are not yet a public compatibility guarantee. The policy below governs repository changes and the evidence required before a package is declared stable.

## Runtime support matrix

YNDS supports Node.js LTS release lines only. The root package engine range and CI matrix are aligned to these lines:

| Node.js line | Minimum / CI target | Upstream lifecycle at policy publication | YNDS status |
| --- | --- | --- | --- |
| 22.x | 22.11.0 minimum | Maintenance LTS; scheduled EOL April 2027 | Supported while upstream LTS remains active |
| 24.x | 24.x | LTS; scheduled EOL April 2028 | Supported |
| 26.x | 26.x | Active LTS; scheduled EOL April 2029 | Supported |

The repository quality workflow runs on Node.js 22.11.0, 24.x, and 26.x. The Storybook build and Chromium browser suite currently run on Node.js 22.x; Node 24/26 browser-runtime support is not claimed until that job is expanded and passes on those lines.

YNDS will stop supporting a Node.js line after its upstream EOL. Where the upstream schedule allows, the removal will be announced at least 90 days before the next YNDS release that drops that line. Alpha/current non-LTS lines and EOL lines are not production support targets.

Source: [Official Node.js release schedule](https://nodejs.org/en/about/previous-releases).

## Package and platform compatibility

### Package API maturity

- Before `1.0.0`, packages are pre-stable. Public API, token names, component props, CSS classes, and generated output may evolve.
- At `1.0.0`, a package must publish its API contract, exports, supported runtimes, browser matrix, and migration guidance before it is treated as stable.
- Package manifests remain `private: true` until their export maps, build artifacts, license, security review, and publishing scope are approved.

### React and browser support

- Storybook currently uses React 19.1.0 to render examples. `@ynds/components` does not yet declare a React peer dependency, so React 19.1.0 is a Storybook fixture version, not a published React compatibility promise.
- Chromium is the only browser engine exercised by the current automated Storybook browser suite. Firefox and WebKit support remain unverified and must not be advertised as tested.
- The existing Storybook fixture verifies Arabic RTL and English LTR tab keyboard behavior, form semantics, axe-core checks, and representative widths of 360px, 768px, and 1440px. See [Accessibility testing](ACCESSIBILITY_TESTING.md).
- Localization defaults and direction utilities are documented in [Localization utilities](LOCALIZATION_UTILITIES.md). A locale or direction is not considered supported merely because a string exists; it must have a test and documented behavior.

## Semantic versioning

### Before 1.0.0

- `patch`: backward-compatible fixes and corrections.
- `minor`: additive features and any intentionally breaking API change.
- A breaking change in a `0.x` package must start its changeset body with `BREAKING:` and include a `## Migration` section with actionable steps.

### From 1.0.0 onward

- `patch`: backward-compatible bug fixes and corrections.
- `minor`: backward-compatible functionality.
- `major`: breaking API, token, CSS, or behavior changes. A major changeset must include a `## Migration` section with actionable steps.

Changesets remain the source of truth for release intent. CI runs `pnpm run check:compatibility` and `pnpm release:status`. The compatibility checker validates package references and declared breaking-change migration notes. It cannot infer every breaking API change from source diffs; authors must declare `BREAKING:` accurately.

## Deprecation lifecycle

For stable APIs:

1. Mark the API as deprecated in source documentation and the release notes.
2. Provide a replacement and a migration guide.
3. Keep the deprecated API available for at least two minor releases or 90 days, whichever is longer.
4. Remove it only in a major release, with the migration guide linked from the changelog.

For pre-1.0 packages, the same two-minor-release / 90-day notice window is the default; removal may use the next minor release because the package is not yet stable. Experimental APIs must be explicitly labelled `experimental` and are outside the stable compatibility promise, but changes still require release notes.

A security, privacy, legal, or serious accessibility defect may require an expedited removal. The release notes must explain the reason, affected versions, mitigation, and migration path where one exists.

## Migration guidance

Every breaking change must include:

- affected package and version range;
- before/after API or token example;
- replacement or workaround;
- required code/configuration changes;
- any data or CSS migration steps;
- rollback or mitigation notes where applicable.

Long-form guides belong in `docs/migrations/` and should provide Arabic and English guidance when the affected behavior is user-facing. Changeset migration bullets are the minimum CI-enforced evidence; they do not replace a full migration guide for complex changes.

## Arabic, English, accessibility, and responsive behavior

Arabic-first behavior is tested with RTL examples; English behavior is tested with LTR examples. Changes to direction-sensitive layout, keyboard order, form semantics, or typography must include representative tests in both directions where applicable.

Responsive examples must be reviewed at mobile, tablet, and desktop widths. Automated overflow checks are regression coverage only; they do not prove all layouts or devices are usable.

Automated axe checks and the selected keyboard tests do not establish full WCAG 2.2 AA conformance. Manual keyboard, screen-reader, zoom, and assistive-technology review remains necessary before making a conformance statement.

## Governance boundary

Compatibility and deprecation rules in this document are repository maintenance policy only. They do not imply government approval, official national identity status, or governmental endorsement of YNDS or Momken.
