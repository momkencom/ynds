# YNDS Governance

## Current operating model
Momken is the **Technical Steward**. It maintains source code, engineering workflows, package quality, CI, documentation infrastructure, and release operations. This role does not confer governmental authority or ownership of national identity assets.

## Governance layers
### National standards authority — to be formally designated
A duly authorized national body must validate official identity assets and approve standards intended to bind government institutions. Until formally identified and documented, these items remain proposals.

### Technical Steward — Momken
- Maintain repository, packages, CI, and releases.
- Publish technical guidance and implementation examples.
- Review technical quality, security, accessibility, and compatibility.
- Coordinate institutional contributions.
- Preserve the boundary between national core and institutional extensions.

### Institutional maintainers
Institutions may maintain themes, templates, and domain-specific extensions within documented compatibility and accessibility requirements.

### Contributors and auditors
Contributors propose changes; auditors review conformance. Neither role independently changes national policy.

## Change classes
| Change | Review |
|---|---|
| Documentation correction | Maintainer |
| Component fix | Maintainer and tests |
| New component or pattern | Design and engineering review |
| National core token | Technical review; national validation when official |
| Official identity asset | Evidence of authorized approval |
| Institutional theme | Institutional maintainer and conformance checks |
| Breaking API | Maintainer review and migration plan |

Material decisions must be recorded under docs/DECISIONS/. Questions about official identity, mandatory standards, or governmental representation must be escalated to the authorized national body.
