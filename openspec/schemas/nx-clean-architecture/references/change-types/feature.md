# Feature

Read when the proposal change type is `feature`.

## Problem

Describe the actor, intended outcome, failure paths and measurable success criteria. Reuse existing capability paths. Follow one objective through all affected projects rather than splitting proposals by layer.

## Contracts

Identify contract changes and consumers. When a frontend in this change consumes the HTTP service, order provider changes, contract checks, client generation and consumer integration. Follow [packages.md](../architecture/packages.md) for OpenAPI and `ng-openapi` generation.

## Guides

When scaffolding new projects in the same feature, use [monorepo.md](../architecture/monorepo.md).

| Applies when | Read |
| --- | --- |
| Contracts or generated clients change | [packages.md](../architecture/packages.md) |
| New projects are scaffolded | [monorepo.md](../architecture/monorepo.md) |
| Angular UI is added or extended | [design-system.md](../architecture/design-system.md), [frontend.md](../architecture/frontend.md) |
| Any feature | [docs.md](../documentation/docs.md) |

When this change adds or extends Angular UI, reuse an existing design system and UI library. If either is missing, create them in the order from [design-system.md](../architecture/design-system.md) before application UI work. Interface tasks use `ui-ux-pro-max` with `--stack angular`.

Cite whether `docs/` exists and create or reuse it when missing. When this change alters observable product behavior, a public contract, setup, or the way a person works in an app, service or the workspace, update the matching Zensical pages under `docs/content/` in the same task groups as that work. Follow [docs.md](../documentation/docs.md).

## Evidence

Link each scenario to test-first tasks and evidence, including end-to-end checks for critical flows against PostgreSQL.
