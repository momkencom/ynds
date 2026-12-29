# Storybook Component Explorer

## Purpose and scope

YNDS uses Storybook 9.1.19 with the React + Vite framework to document and inspect reusable component examples independently of consuming applications.

The Storybook workspace is isolated under `.storybook/` and uses its own pinned npm dependency graph and `package-lock.json`. It is intentionally outside the pnpm workspace so the component packages remain framework-consumable and the root workspace lockfile does not acquire Storybook's development-only dependency tree.

## Included capabilities

- Component stories are discovered from `packages/components/src/**/*.stories.tsx`.
- Autodocs pages are generated from story metadata.
- Direction toolbar switches the story canvas between Arabic RTL (`lang="ar" dir="rtl"`) and English LTR (`lang="en" dir="ltr"`).
- Theme toolbar switches between neutral light defaults and a dark demonstration theme.
- Viewport controls include mobile, large mobile, tablet, laptop, and desktop dimensions.
- `@storybook/addon-a11y` provides axe-based checks in the Storybook UI and the test runner is configured to fail on reported accessibility violations.
- Storybook's React/Vite build uses the automatic JSX runtime for package source files.

## Run locally

From the repository root:

```sh
cd .storybook
npm ci
npm run storybook
```

Open `http://localhost:6006`.

Build static Storybook output:

```sh
npm run build
```

Run browser accessibility tests (Chromium required):

```sh
npx playwright install chromium
npm run storybook
# In another terminal, from .storybook:
npm run test:storybook
```

The repository CI runs the same build and test commands on Ubuntu 24.04.

## GitHub Pages

The Pages workflow builds Storybook with `STORYBOOK_BASE=/ynds/storybook/` and publishes the output under:

`https://momkencom.github.io/ynds/storybook/`

The documentation portal links to the component explorer.

## Theme and identity governance

The light and dark values are demonstration values for component inspection only. They are not an approved national palette, official government identity, or an institution's production theme. Institutions must use the shared theme contract and their own authorized identity inputs.

## Accessibility limits

The Storybook test runner executes axe checks against the rendered stories, and the viewport toolbar supports responsive inspection. These checks do not prove full WCAG 2.2 AA conformance. Keyboard-only use, screen-reader behavior, zoom/reflow, real-device testing, and component states not represented by stories still require review.
