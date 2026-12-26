# Quality gates

Read when planning or closing verification.

## Commands

Confirm configured targets before running the applicable checks. Record the actual Git baseline per [git.md](../conventions/git.md) and include all changed inputs.

```sh
pnpm nx affected -t lint typecheck test build
pnpm nx affected -t test-integration
pnpm nx affected -t e2e
```

## Impact

Compare selected tasks with `impact.md`. Explicitly run omitted required consumers. Check import restrictions, cycles, OpenAPI compatibility, client reproducibility and migrations where relevant. A missing required target is BLOCKED, not PASSED. Explain every NOT_APPLICABLE result.

## Close

Cover every acceptance scenario, changed rule, expected failure and relevant boundary. Coverage percentages alone are insufficient. Require implemented requirements, passing checks, current contracts and docs, no architectural violations, recorded evidence and no outstanding mandatory tasks. A checked task list alone is not completion.
