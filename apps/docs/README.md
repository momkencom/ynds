# YNDS Documentation Portal

Static bilingual documentation portal sources.

- `src/index.html`: catalogue and search shell.
- `src/article.html`: article page template.
- `src/styles.css`: responsive RTL/LTR styles.
- `src/app.js`: language switching, category filtering, and client-side search.
- `../../docs/site/catalog.json`: bilingual titles, summaries, categories, and canonical Markdown source paths.

Build from the repository root with `pnpm run build:docs`. Generated output is `dist/docs`.

The interface and catalogue metadata are Arabic/English. Article bodies remain in their canonical source language (currently English) and are marked with their own language and direction metadata.
