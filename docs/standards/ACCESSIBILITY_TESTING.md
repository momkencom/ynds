# Accessibility test suite

## Purpose

YNDS runs automated accessibility checks against its Storybook component and government-pattern stories. The suite is a regression signal for the rendered examples; it is not a substitute for design review, assistive-technology testing, or institutional acceptance.

## Automated axe-core checks

The pinned `@storybook/addon-a11y` integration uses axe-core. The project-level Storybook preview sets `parameters.a11y.test` to `error`, so detected violations fail the Storybook test-runner command and the CI job rather than remaining advisory warnings.

The `color-contrast` axe rule is explicitly enabled. The check runs against the rendered story examples using the addon's Storybook test-runner integration. Story-level configuration may refine axe options, but must not silently disable the project baseline without a documented reason and a focused exception.

## Keyboard, semantics, and responsive regression coverage

The `Accessibility/Keyboard and semantics` story provides stable browser-test fixtures for:

- LTR tabs: `ArrowRight` selects and focuses the next enabled tab.
- RTL tabs: `ArrowLeft` selects and focuses the next enabled tab.
- Form semantics: the input has an associated visible label, exposes `aria-invalid`, and references its error text through `aria-describedby`.
- Responsive layout: the fixture is checked at 360px mobile, 768px tablet, and 1440px desktop widths for horizontal overflow.

The Storybook `postVisit` hook performs these real-browser assertions. The hook is deliberately limited to this fixture; axe-core continues to scan all enabled stories.

## Running the checks

The CI workflow installs the pinned Storybook dependencies, builds Storybook, installs Chromium, starts the Storybook server, and runs:

```sh
cd .storybook
npm run test:storybook
```

For local execution, start the Storybook server on port 6006 with `npm run storybook` in one terminal, then run `npm run test:storybook` in another terminal.

The repository-level contract tests run through the root `pnpm test` command.

## Scope and limitations

Automated axe checks and the focused keyboard assertions cover only the rendered states and interactions represented by the Storybook stories. They do not prove that every component state, application workflow, browser/assistive-technology combination, zoom level, touch target, or real institutional deployment is accessible.

A passing CI run does not establish full WCAG 2.2 AA conformance. Manual keyboard-only review, screen-reader testing, responsive and zoom review, and representative user testing remain required before any conformance statement or institutional acceptance.

These checks are engineering evidence only. They do not imply government approval, official national identity status, or governmental endorsement of YNDS or Momken.
