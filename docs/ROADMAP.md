# YNDS Roadmap

Delivery is sequential. Each phase has an acceptance gate.

| Phase | Scope | Exit criteria |
|---|---|---|
| 0 — Project Foundation | Repository, governance docs, workspace conventions, CI | Policies and initial CI verified |
| 1 — National Foundations | Tokens, typography, layout, themes | Token schema and foundation docs validated |
| 2 — RTL & Localization | RTL/LTR, locale utilities, formatting | Arabic and English cases pass |
| 3 — Core Components | Accessible React components | Tests, docs, accessibility checks pass |
| 4 — Institutional Theming | Theme contracts and isolation | Themes cannot mutate protected core |
| 5 — Government Patterns | Service journeys and patterns | Reference flows documented and tested |
| 6 — Developer Platform | Docs, Storybook, playground | Adopters can install and use packages |
| 7 — Governance & Release | Release automation and governance foundations | Reproducible releases and compatibility policy |
| 8 — Institutional Pilot | Pilot integration and feedback | Pilot acceptance and follow-up plan |

## Execution rules
- Work one Epic at a time.
- Keep issues small, testable, and linked to their parent Epic.
- Record architecture decisions in docs/DECISIONS/.
- Do not claim official national approval without evidence.
- Do not publish stable packages until license, identity asset rights, accessibility, and release policies are resolved.
