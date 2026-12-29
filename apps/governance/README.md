# YNDS Governance Portal — Public Preview

This is the Phase 1 public, static UI prototype for the YNDS governance workspace.

- Preview route after GitHub Pages deployment: `/ynds/governance/`
- Arabic-first interface with English and RTL/LTR switching.
- Overview, technical review queue, institution extension catalogue, and audit-history read view.
- All displayed records are local synthetic fixtures.

## Important limitations

This is a presentation prototype, not an operational governance service. It has no authentication, authorization, API, database, account management, privileged mutations, external approval integration, or persistent audit storage. Controls for unavailable operations are visibly disabled. Do not enter credentials or personal/citizen information. No real institution is enrolled or represented.

The prototype is published on GitHub Pages because it contains only public static assets and synthetic data. The authenticated governance frontend and backend must be separately hosted as specified in ADR 0002; GitHub Pages must never host secrets or trusted server-side logic.

Momken remains the Technical Steward only. The interface does not imply governmental authority, endorsement, certification, or national identity approval.
