# Repository guide

This repository publishes portable OpenSpec schemas and the tooling around them. Keep changes focused on the package that owns the behavior.

## Project map

| Path | Purpose |
| --- | --- |
| `packages/nx-clean-architecture/schema/` | Canonical installable OpenSpec schema, references, templates, and schema tests |
| `packages/nx-clean-architecture/skills/` | Skills distributed with the schema |
| `packages/nx-clean-architecture/plugin/` | Nx generators, their templates, and generator tests |
| `packages/docs/` | Zensical documentation site, including the schema and generator catalog |
| `packages/nx-clean-architecture/installer/` | Installer scripts and tests |
| `.github/workflows/` | CI validation and tagged plugin releases |

When changing an Nx generator, inspect its tests and generated files/templates as well as the generator implementation. When changing a generator's implementation, schema, templates, or generated files, review and update the corresponding documentation in `packages/docs`, especially the generator catalog entries, arguments, command previews, and generated-file lists. When changing the schema or installer, check the corresponding consumer-facing behavior and tests.

## Toolchain and checks

- Use pnpm (`packageManager` in the root `package.json`) and the Nx versions pinned there.
- CI uses Node.js 22 and installs OpenSpec CLI 2.4.2.
- Install dependencies with `pnpm install --frozen-lockfile`.
- Run the repository test suite with `pnpm test`. It covers the schema, installer, and plugin Nx projects.
- For schema changes, also run the schema validation used by `.github/workflows/test.yml` and `.github/workflows/nx-clean-architecture.yml`. It requires OpenSpec CLI 2.4.2 and a link at `openspec/schemas/nx-clean-architecture` pointing to `packages/nx-clean-architecture/schema`. Check for an existing path before creating the link.
- Treat the GitHub workflows as the source of truth for CI checks. Confirm a relevant Nx target exists before suggesting or running additional targets.

## Plan, branch, and pull request workflow

1. If work is planned, include the branch name in the plan before implementation. Use that branch for the planned changes.
2. Run the relevant local tests and validation. Open a pull request for the completed work (including its plan artifacts, when applicable) only after those checks pass.
3. Wait for the pull request's required CI checks to pass, then ask the user whether to merge. Never merge without the user's explicit approval.
4. If GitHub CLI access, authentication, or a remote is unavailable, explain the blocker instead of claiming the pull request was created.

Before switching branches or staging files, inspect the Git status and preserve unrelated user changes.
