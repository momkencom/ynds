# Engineering Standards

This document defines the shared baseline for every YNDS workspace. Package-level
configuration may extend these rules, but must not weaken the repository baseline.

## Runtime and package management

- Use Node.js 22 or newer.
- Use pnpm workspaces and commit the lockfile with dependency changes.
- Pin direct tool dependencies when they are introduced; do not rely on floating
  versions or unverified package versions.
- Add a tool dependency only in the pull request that adds its first real consumer,
  with its configuration, lockfile update, and CI command.

## TypeScript

- Extend the root `tsconfig.base.json` from every TypeScript package.
- Keep `strict`, `noEmit`, `forceConsistentCasingInFileNames`, and
  `verbatimModuleSyntax` enabled.
- Package-specific configs may set output and environment options, but must not
  disable strictness.
- Prefer explicit public API types and avoid `any`; use `unknown` at untrusted
  boundaries and narrow it before use.

## Formatting and source hygiene

- Follow `.editorconfig`: UTF-8, LF, two spaces, final newline, and no trailing
  whitespace (except intentional Markdown line breaks).
- Use semantic, descriptive names and keep modules focused.
- Keep Arabic and English content in Unicode; do not transliterate Arabic strings.
- Use CSS logical properties in UI packages so RTL and LTR layouts share styles.

## Linting and tests

- New TypeScript packages must introduce the repository-approved ESLint flat
  configuration and formatter integration alongside their first source files.
- Add the exact tool versions and lockfile changes in that same pull request;
  do not add placeholder scripts that refer to tools not installed in the workspace.
- Unit tests must be deterministic and colocated with, or clearly grouped by,
  the package they verify. Name tests by observable behavior.
- Prefer Node.js built-in test runner for repository-level scripts. UI packages
  may adopt the shared component-testing stack when their first components land.
- Every behavior change must include a test. CI must run the repository checks and
  all package test commands before merge.

## Repository quality commands

- `pnpm run check:repository` checks whitespace errors in the working tree.
- `pnpm run check:config` verifies the protected TypeScript baseline.
- `pnpm test` runs repository-level tests with Node.js built-ins.

The first package-level lint, format, typecheck, and component-test toolchain must
be selected and pinned before that package is considered complete.
