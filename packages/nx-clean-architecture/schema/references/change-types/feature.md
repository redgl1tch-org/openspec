# Feature

Read when the proposal change type is `feature`.

## Problem

Describe the actor, intended outcome, failure paths and measurable success criteria. Reuse existing capability paths. Follow one objective through all affected projects rather than splitting proposals by layer.

## Contracts

Identify contract changes and consumers. When a frontend in this change consumes the HTTP service, order provider changes, contract checks, client generation and consumer integration. Consult `workspace-engineer` and `backend-engineer` for OpenAPI and `ng-openapi` generation.

## Guides

When scaffolding new projects in the same feature, consult `workspace-engineer` and run the matching `@nx-clean-architecture/plugin` generator.

| Applies when | Consult |
| --- | --- |
| Contracts or generated clients change | `workspace-engineer`, `backend-engineer`, `frontend-engineer` |
| New projects are scaffolded | `workspace-engineer` |
| Angular UI is added or extended | `art-director`, `frontend-engineer` |
| Any feature | `workspace-engineer` |

When this change adds or extends Angular UI, reuse an existing design system and UI library. If either is missing, create them in the order from `art-director` before application UI work. Interface tasks use `frontend-engineer` and `frontend-design`.
Consult `frontend-engineer` for the Angular 22 baseline, Signal Forms and artifact cards. Create Angular feature artifacts with the matching `@nx-clean-architecture/plugin` generators.
When this change creates or extends a NestJS service, consult `backend-engineer` for the NestJS 12 baseline, MikroORM 7 and artifact cards. Create Nest feature artifacts with the matching @nx-clean-architecture/plugin generators.

Cite whether `docs/` exists and create or reuse it when missing. When this change alters observable product behavior, a public contract, setup, or the way a person works in an app, service or the workspace, update the matching Zensical pages under `docs/content/` in the same task groups as that work. Consult `workspace-engineer`.

## Evidence

Link each scenario to test-first tasks and evidence, including end-to-end checks for critical flows against PostgreSQL.
