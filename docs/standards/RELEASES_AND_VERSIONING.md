# Package versioning and release policy

## Current package state

The workspace contains four reusable YNDS packages:

| Package | Initial version | Publishing state |
| --- | --- | --- |
| `@ynds/components` | `0.1.0` | Private |
| `@ynds/tokens` | `0.1.0` | Private |
| `@ynds/rtl` | `0.1.0` | Private |
| `@ynds/typography` | `0.1.0` | Private |

All four packages are explicitly private. Their version metadata allows coordinated internal versioning while implementation and package export contracts mature. This configuration does not authorize npm publication.

## Changesets workflow

Changesets is the source of truth for package release intent and semver changes.

- Create a changeset for each user-visible package change with `pnpm changeset`.
- Validate pending release metadata with `pnpm release:status`.
- Validate breaking-change migration notes with `pnpm run check:compatibility`.
- Generate versions and changelogs with `pnpm release:version`.
- The `Version Packages` workflow runs on pushes to `main` but creates or updates a version PR only when the repository variable `YNDS_ENABLE_VERSION_PR_AUTOMATION` is explicitly set to `true`. It does not publish packages, create GitHub Releases, or push Git tags.
- Private packages are versioned, but are not tagged or published by Changesets.

The repository uses conservative access defaults (`restricted`). Before any package is made public, review its API surface, exports, generated files, license, security posture, namespace ownership, and release documentation. Change package privacy and Changesets access only after that review.

## Prereleases

Enter prerelease mode on a dedicated release branch:

```sh
pnpm release:pre:enter beta
pnpm release:status
pnpm release:version
```

After the prerelease cycle, exit prerelease mode:

```sh
pnpm release:pre:exit
```

Changesets uses the prerelease label in package versions. The manual publish workflow separately selects the npm dist-tag (`next`, `beta`, or `latest`).

## Controlled publishing

Publishing is deliberately separate from version PR creation.

1. Review and merge the generated version PR.
2. Ensure at least one package has been explicitly changed to `"private": false`.
3. Configure the GitHub Actions environment `npm-production` with required reviewers and deployment protection rules.
4. Configure npm Trusted Publishing for this repository and the exact `.github/workflows/publish.yml` workflow. The workflow uses GitHub OIDC; it does not store an npm token in repository files.
5. Manually dispatch `Publish Packages`, select the intended dist-tag, and set `confirm_release` to true.

The publish guard rejects a workspace with no explicitly public `@ynds/*` packages. It also ignores packages outside the YNDS namespace and manifests that omit the explicit public setting. This prevents the current private workspace from being published accidentally.

The `npm-production` environment must be configured with required reviewers in GitHub repository settings before publishing is enabled. Merely naming an environment in a workflow does not create approval rules.

## Repository automation requirements and current permission gate

In repository Settings â Actions â General, the Changesets action needs permission to create the generated version PR. The repository currently blocks that operation even though the workflow requests `contents: write` and `pull-requests: write`.

The version workflow is disabled by default until the repository variable `YNDS_ENABLE_VERSION_PR_AUTOMATION=true` is deliberately configured. When enabled, it prefers the optional Actions secret `YNDS_RELEASE_PR_TOKEN` and falls back to `GITHUB_TOKEN` only when that secret is absent. A narrowly scoped GitHub App or fine-grained token with only repository contents and pull-request write permissions is the preferred route.

The GitHub setting is labelled **Allow GitHub Actions to create and approve pull requests**. GitHub exposes it through `can_approve_pull_request_reviews`; enabling it grants a broader ability than PR creation alone because workflows using `GITHUB_TOKEN` can also approve pull-request reviews. It is currently disabled. Do not enable it without a separate security decision. An alternative is a dedicated GitHub App or fine-grained token with narrowly scoped pull-request permissions, stored as an Actions secret.

- Keep release workflows restricted to the intended protected branch and approved environment.
- Review the generated changelog and package diffs before merging each version PR.
- Never commit registry credentials or tokens.

## Governance boundary

Momken is the technical steward and repository maintainer, not a government accreditor or statutory authority. A passing release workflow, an npm package, or a GitHub release does not imply government ownership, official national identity approval, or governmental endorsement. Those claims require separate authorization by a duly empowered national body.
