# Quality gates

## Baseline and targets

Record the actual Git baseline and include all changed inputs. Confirm configured targets before running the applicable checks:

## Commands

```sh
pnpm nx affected -t lint typecheck test build
pnpm nx affected -t test-integration
pnpm nx affected -t e2e
```

## Impact

Compare selected tasks with `impact.md`. Explicitly run omitted required consumers. Check import restrictions, cycles, OpenAPI compatibility, client reproducibility and migrations where relevant. A missing required target is BLOCKED, not PASSED. Explain every NOT_APPLICABLE result.

## Platform confirmations

For Angular apps, confirm `typecheck` is the overridden `tsc --noEmit` target from [typescript.md](../conventions/typescript.md), not a broken `tsc --build` after `@nx/js:typescript-sync`. For `packages/frontend/ui`, confirm peer declarations (`tslib`, router when used) and that Storybook/build-storybook succeed with stories rendering. When this change creates or extends Angular UI, confirm the minimum catalog from [design-system.md](../architecture/design-system.md) is present and complete. A missing catalog primitive is not PASSED. For e2e, confirm the suite starts API + PostgreSQL + proxied web, not only the frontend serve target.

When this change creates `docs/` or updates Zensical pages, run `pnpm nx build docs`, or the project's actual `build` target if the workspace named it differently. Confirm that target exists. Name the `docs/content/` paths that had to change. Missing `uv`, Python, Zensical or the `build` target is `BLOCKED`. A failed build is `FAILED`. If documentation was assessed and left unchanged, record `NOT_APPLICABLE` with the reason. Do not invent a successful docs build.

## Close

Cover every acceptance scenario, changed rule, expected failure and relevant boundary. Coverage percentages alone are insufficient. Require implemented requirements, passing checks, current contracts and docs, no architectural violations, recorded evidence and no outstanding mandatory tasks. A checked task list alone is not completion.
