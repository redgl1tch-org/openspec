# Tasks

## Execution
- Mode: hybrid
- Isolation: one workspace

## Wave 1 — shared foundations and project scaffolding

- [ ] [TASK-001] Create the NEXUS design-system project and materialize the approved token and component-spec direction before any Angular UI is created; verify token/build output.
  Skill: art-director
  Depends on: none
  Writes: packages/frontend/design-system/
  Exclusive: package.json, pnpm-lock.yaml, pnpm-workspace.yaml, nx.json
  Verify: VER-001, VER-010
  Generator: pnpm nx g @nx-clean-architecture/plugin:design-system --no-interactive
- [ ] [TASK-002] Create the framework-free shared Result library required by both runtime platforms.
  Skill: workspace-engineer
  Depends on: TASK-001
  Writes: packages/shared/arch/
  Exclusive: package.json, pnpm-lock.yaml, pnpm-workspace.yaml, nx.json
  Verify: VER-001
  Generator: pnpm nx g @nx-clean-architecture/plugin:shared-library arch --no-interactive
- [ ] [TASK-003] Create the shared primitive UI library after the design-system project.
  Skill: art-director
  Depends on: TASK-002
  Writes: packages/frontend/ui/
  Exclusive: package.json, pnpm-lock.yaml, pnpm-workspace.yaml, nx.json
  Verify: VER-003
  Generator: pnpm nx g @nx-clean-architecture/plugin:ui-library --no-interactive
- [ ] [TASK-004] RED: add failing public-contract tests for Result success, failure, and mapping behavior before implementing shared Result primitives.
  Skill: workspace-engineer
  Depends on: TASK-002
  Writes: packages/shared/arch/src/
  Exclusive: none
  Verify: VER-014
  Generator: none
- [ ] [TASK-005] GREEN: implement the minimum typed Result contract and error mapping needed by the approved service and app flows.
  Skill: workspace-engineer
  Depends on: TASK-004
  Writes: packages/shared/arch/src/
  Exclusive: none
  Verify: VER-014
  Generator: none
- [ ] [TASK-006] REFACTOR: simplify the shared Result API while retaining its tests, public exports, and strict type guarantees.
  Skill: workspace-engineer
  Depends on: TASK-005
  Writes: packages/shared/arch/src/
  Exclusive: none
  Verify: VER-014
  Generator: none
- [ ] [TASK-007] RED: add failing interaction and keyboard tests for Button, Link, Card, Input, Textarea, Select, Checkbox, Radio, and Alert.
  Skill: art-director
  Depends on: TASK-003
  Writes: packages/frontend/ui/
  Exclusive: none
  Verify: VER-010
  Generator: none
- [ ] [TASK-008] GREEN: implement the nine accessible, standalone OnPush primitives with token-backed states, Storybook stories, and the minimum interaction behavior.
  Skill: art-director
  Depends on: TASK-007
  Writes: packages/frontend/ui/
  Exclusive: none
  Verify: VER-010
  Generator: none
- [ ] [TASK-009] REFACTOR: remove generator stubs and align primitive APIs, Storybook rendering, keyboard behavior, and token use without weakening tests.
  Skill: art-director
  Depends on: TASK-008
  Writes: packages/frontend/ui/
  Exclusive: none
  Verify: VER-010
  Generator: none
- [ ] [TASK-010] Scaffold the independently deployable NEXUS NestJS service with PostgreSQL/MikroORM wiring and OpenAPI targets.
  Skill: backend-engineer
  Depends on: TASK-006, TASK-009
  Writes: microservices/nexus/
  Exclusive: package.json, pnpm-lock.yaml, pnpm-workspace.yaml, nx.json
  Verify: VER-001
  Generator: pnpm nx g @nx-clean-architecture/plugin:nest-service nexus --scope=nexus --no-interactive
- [ ] [TASK-011] Create the Zensical docs project now that the workspace layout is established.
  Skill: workspace-engineer
  Depends on: TASK-009, TASK-010
  Writes: docs/
  Exclusive: package.json, pnpm-lock.yaml, pnpm-workspace.yaml, nx.json
  Verify: VER-012
  Generator: pnpm nx g @nx-clean-architecture/plugin:docs --no-interactive
- [ ] [TASK-012] Scaffold the NEXUS Angular application after the design-system, UI library, and service exist; confirm generated Angular version is at least 22.
  Skill: frontend-engineer
  Depends on: TASK-009, TASK-011
  Writes: apps/nexus/
  Exclusive: package.json, pnpm-lock.yaml, pnpm-workspace.yaml, nx.json
  Verify: VER-001
  Generator: pnpm nx g @nx-clean-architecture/plugin:angular-application nexus --scope=nexus --port=4300 --no-interactive

## Wave 2 — authentication

- [ ] [TASK-013] RED: add public HTTP and persistence tests for invited-user email/password sign-in, generic invalid-credential failure, session expiry, and logout.
  Skill: backend-engineer
  Depends on: TASK-012
  Writes: microservices/nexus/src/modules/auth/
  Exclusive: none
  Verify: VER-002
  Generator: none
- [ ] [TASK-014] GREEN: implement authenticated sessions and password handling through the service boundary; verify denied credentials do not disclose account existence.
  Skill: backend-engineer
  Depends on: TASK-013
  Writes: microservices/nexus/src/modules/auth/
  Exclusive: microservices/nexus/src/app.module.ts
  Verify: VER-002
  Generator: pnpm nx g @nx-clean-architecture/plugin:nest-feature --service=nexus --module=auth --entity=user --useCase=sign-in --kind=command --controller=true --persistence=true --no-interactive
- [ ] [TASK-015] REFACTOR: simplify the auth use case and persistence boundary while preserving session, failure, and secret-handling tests.
  Skill: backend-engineer
  Depends on: TASK-014
  Writes: microservices/nexus/src/modules/auth/
  Exclusive: none
  Verify: VER-002
  Generator: none

## Wave 3 — teams and authorization

- [ ] [TASK-016] RED: add public tests for team invitations, role assignment, cross-team access denial, and Admin/Manager/Member/Viewer permission boundaries.
  Skill: backend-engineer
  Depends on: TASK-015
  Writes: microservices/nexus/src/modules/teams/
  Exclusive: none
  Verify: VER-003
  Generator: none
- [ ] [TASK-017] GREEN: implement membership, invitations, server-side role authorization, and configured weekly member capacity.
  Skill: backend-engineer
  Depends on: TASK-016
  Writes: microservices/nexus/src/modules/teams/
  Exclusive: microservices/nexus/src/app.module.ts
  Verify: VER-003, VER-006
  Generator: pnpm nx g @nx-clean-architecture/plugin:nest-feature --service=nexus --module=teams --entity=membership --useCase=invite-member --kind=command --controller=true --persistence=true --no-interactive
- [ ] [TASK-018] REFACTOR: consolidate role and capacity invariants while preserving denied-operation no-side-effect checks.
  Skill: backend-engineer
  Depends on: TASK-017
  Writes: microservices/nexus/src/modules/teams/
  Exclusive: none
  Verify: VER-003, VER-006
  Generator: none

## Wave 4 — projects

- [ ] [TASK-019] RED: add public tests for project creation, editing, archival, deletion permissions, ownership, dates, budgets, and task-derived progress.
  Skill: backend-engineer
  Depends on: TASK-018
  Writes: microservices/nexus/src/modules/projects/
  Exclusive: none
  Verify: VER-004
  Generator: none
- [ ] [TASK-020] GREEN: implement authorized project lifecycle operations and progress derived from persisted task completion.
  Skill: backend-engineer
  Depends on: TASK-019
  Writes: microservices/nexus/src/modules/projects/
  Exclusive: microservices/nexus/src/app.module.ts
  Verify: VER-004
  Generator: pnpm nx g @nx-clean-architecture/plugin:nest-feature --service=nexus --module=projects --entity=project --useCase=create-project --kind=command --controller=true --persistence=true --no-interactive
- [ ] [TASK-021] REFACTOR: remove duplicated project status/progress logic while keeping lifecycle, role, and persistence assertions green.
  Skill: backend-engineer
  Depends on: TASK-020
  Writes: microservices/nexus/src/modules/projects/
  Exclusive: none
  Verify: VER-004
  Generator: none

## Wave 5 — tasks

- [ ] [TASK-022] RED: add public tests for tasks/subtasks, estimates, assignment, priorities, deadlines, dependencies, comments, attachment metadata, and invalid dependency cycles.
  Skill: backend-engineer
  Depends on: TASK-021
  Writes: microservices/nexus/src/modules/tasks/
  Exclusive: none
  Verify: VER-005
  Generator: none
- [ ] [TASK-023] GREEN: implement task lifecycle and collaboration with validated estimates, authorization, dependency rules, and atomic persistence.
  Skill: backend-engineer
  Depends on: TASK-022
  Writes: microservices/nexus/src/modules/tasks/
  Exclusive: microservices/nexus/src/app.module.ts
  Verify: VER-005
  Generator: pnpm nx g @nx-clean-architecture/plugin:nest-feature --service=nexus --module=tasks --entity=task --useCase=update-task --kind=command --controller=true --persistence=true --no-interactive
- [ ] [TASK-024] REFACTOR: consolidate task invariants and adapters while preserving dependency, authorization, and failed-write behavior.
  Skill: backend-engineer
  Depends on: TASK-023
  Writes: microservices/nexus/src/modules/tasks/
  Exclusive: none
  Verify: VER-005
  Generator: none

## Wave 6 — overview and capacity risk

- [ ] [TASK-025] RED: add public tests for dashboard summaries, overdue/blocked indicators, member overload, and insufficient remaining capacity before project end.
  Skill: backend-engineer
  Depends on: TASK-024
  Writes: microservices/nexus/src/modules/overview/
  Exclusive: none
  Verify: VER-006
  Generator: none
- [ ] [TASK-026] GREEN: implement dashboard aggregates and project/member risk queries from persisted estimates, capacity, deadlines, and dependencies.
  Skill: backend-engineer
  Depends on: TASK-025
  Writes: microservices/nexus/src/modules/overview/
  Exclusive: microservices/nexus/src/app.module.ts
  Verify: VER-006
  Generator: pnpm nx g @nx-clean-architecture/plugin:nest-feature --service=nexus --module=overview --entity=project-summary --useCase=get-overview --kind=query --controller=true --persistence=true --no-interactive
- [ ] [TASK-027] REFACTOR: simplify derived risk calculations and preserve boundary tests for missing capacity and estimates.
  Skill: backend-engineer
  Depends on: TASK-026
  Writes: microservices/nexus/src/modules/overview/
  Exclusive: none
  Verify: VER-006
  Generator: none

## Wave 7 — calendar

- [ ] [TASK-028] RED: add public tests for task/milestone dates, project/member filters, access control, and capacity conflicts at date boundaries.
  Skill: backend-engineer
  Depends on: TASK-027
  Writes: microservices/nexus/src/modules/calendar/
  Exclusive: none
  Verify: VER-007
  Generator: none
- [ ] [TASK-029] GREEN: implement authorized calendar queries and conflict detection using task estimates and weekly capacity.
  Skill: backend-engineer
  Depends on: TASK-028
  Writes: microservices/nexus/src/modules/calendar/
  Exclusive: microservices/nexus/src/app.module.ts
  Verify: VER-007
  Generator: pnpm nx g @nx-clean-architecture/plugin:nest-feature --service=nexus --module=calendar --entity=calendar-entry --useCase=get-calendar --kind=query --controller=true --persistence=true --no-interactive
- [ ] [TASK-030] REFACTOR: centralize date filtering and preserve timezone, filter-combination, and authorization tests.
  Skill: backend-engineer
  Depends on: TASK-029
  Writes: microservices/nexus/src/modules/calendar/
  Exclusive: none
  Verify: VER-007
  Generator: none

## Wave 8 — notifications

- [ ] [TASK-031] RED: add public tests for assignment, project-change, upcoming-deadline, overdue notifications, duplicate delivery, and provider failure.
  Skill: backend-engineer
  Depends on: TASK-030
  Writes: microservices/nexus/src/modules/notifications/
  Exclusive: none
  Verify: VER-008
  Generator: none
- [ ] [TASK-032] GREEN: implement in-app notification persistence and a transactional outbox with retryable email delivery.
  Skill: backend-engineer
  Depends on: TASK-031
  Writes: microservices/nexus/src/modules/notifications/
  Exclusive: microservices/nexus/src/app.module.ts, microservices/nexus/src/migrations/
  Verify: VER-008
  Generator: pnpm nx g @nx-clean-architecture/plugin:nest-feature --service=nexus --module=notifications --entity=notification --useCase=notify-assignment --kind=command --controller=true --persistence=true --no-interactive
- [ ] [TASK-033] REFACTOR: isolate the email adapter and delivery retry policy while preserving idempotency and transaction tests.
  Skill: backend-engineer
  Depends on: TASK-032
  Writes: microservices/nexus/src/modules/notifications/
  Exclusive: none
  Verify: VER-008
  Generator: none

## Wave 9 — audit history

- [ ] [TASK-034] RED: add public tests for actor, affected project/record, changed values, timestamps, access restrictions, and rollback without audit writes.
  Skill: backend-engineer
  Depends on: TASK-033
  Writes: microservices/nexus/src/modules/audit/
  Exclusive: none
  Verify: VER-009
  Generator: none
- [ ] [TASK-035] GREEN: implement append-only actor-attributed audit entries for successful project/task mutations and authorized history queries.
  Skill: backend-engineer
  Depends on: TASK-034
  Writes: microservices/nexus/src/modules/audit/
  Exclusive: microservices/nexus/src/app.module.ts, microservices/nexus/src/migrations/
  Verify: VER-009
  Generator: pnpm nx g @nx-clean-architecture/plugin:nest-feature --service=nexus --module=audit --entity=audit-entry --useCase=get-project-activity --kind=query --controller=true --persistence=true --no-interactive
- [ ] [TASK-036] REFACTOR: consolidate audit capture at the mutation boundary while preserving atomicity and actor-attribution tests.
  Skill: backend-engineer
  Depends on: TASK-035
  Writes: microservices/nexus/src/modules/audit/
  Exclusive: none
  Verify: VER-009
  Generator: none

## Wave 10 — stable API and client

- [ ] [TASK-037] Generate the Angular client package only after the NEXUS OpenAPI contract is stable.
  Skill: workspace-engineer
  Depends on: TASK-036
  Writes: packages/frontend/api-clients/nexus/
  Exclusive: package.json, pnpm-lock.yaml, pnpm-workspace.yaml, nx.json
  Verify: VER-011
  Generator: pnpm nx g @nx-clean-architecture/plugin:api-client nexus --no-interactive
- [ ] [TASK-038] Generate OpenAPI and the Angular client, then regenerate and verify there is no diff or handwritten generated code.
  Skill: workspace-engineer
  Depends on: TASK-037
  Writes: microservices/nexus/openapi.json, packages/frontend/api-clients/nexus/
  Exclusive: microservices/nexus/openapi.json, packages/frontend/api-clients/nexus/src/generated/
  Verify: VER-011
  Generator: none

## Wave 11 — authentication and team UI

- [ ] [TASK-039] RED: add browser tests for sign-in, generic credential failure, role-aware team actions, and invitation flow.
  Skill: frontend-engineer
  Depends on: TASK-038
  Writes: apps/nexus/
  Exclusive: apps/nexus/e2e/
  Verify: VER-010
  Generator: none
- [ ] [TASK-040] GREEN: implement localized sign-in and team membership flows using credentialed generated-client adapters and the shared UI primitives.
  Skill: frontend-engineer
  Depends on: TASK-039
  Writes: apps/nexus/src/app/modules/auth/, apps/nexus/src/app/modules/teams/, apps/nexus/src/app/pages/
  Exclusive: apps/nexus/src/app/app.routes.ts
  Verify: VER-010
  Generator: pnpm nx g @nx-clean-architecture/plugin:angular-feature --app=nexus --module=auth --entity=session --useCase=sign-in --kind=command --client=nexus --page=sign-in --no-interactive
- [ ] [TASK-041] REFACTOR: simplify auth/team facades and page composition while preserving keyboard, role, and credentialed-request browser assertions.
  Skill: frontend-engineer
  Depends on: TASK-040
  Writes: apps/nexus/src/app/modules/auth/, apps/nexus/src/app/modules/teams/, apps/nexus/src/app/pages/
  Exclusive: none
  Verify: VER-010
  Generator: none

## Wave 12 — project and task UI

- [ ] [TASK-042] RED: add browser tests for project creation, Kanban status, task assignment, estimate editing, dependency blocking, and task collaboration.
  Skill: frontend-engineer
  Depends on: TASK-041
  Writes: apps/nexus/
  Exclusive: apps/nexus/e2e/
  Verify: VER-010
  Generator: none
- [ ] [TASK-043] GREEN: implement responsive project board/detail and task flows with localized Signal Forms and shared token-backed primitives.
  Skill: frontend-engineer
  Depends on: TASK-042
  Writes: apps/nexus/src/app/modules/projects/, apps/nexus/src/app/modules/tasks/, apps/nexus/src/app/pages/
  Exclusive: apps/nexus/src/app/app.routes.ts
  Verify: VER-010
  Generator: pnpm nx g @nx-clean-architecture/plugin:angular-feature --app=nexus --module=projects --entity=project --useCase=create-project --kind=command --client=nexus --page=projects --no-interactive
- [ ] [TASK-044] REFACTOR: remove duplicate project/task presentation state while preserving project, task, and responsive browser tests.
  Skill: frontend-engineer
  Depends on: TASK-043
  Writes: apps/nexus/src/app/modules/projects/, apps/nexus/src/app/modules/tasks/, apps/nexus/src/app/pages/
  Exclusive: none
  Verify: VER-010
  Generator: none

## Wave 13 — overview, calendar, notifications, and audit UI

- [ ] [TASK-045] RED: add browser tests for dashboard risk/workload, calendar filters/conflicts, notification inbox, and authorized project activity.
  Skill: frontend-engineer
  Depends on: TASK-044
  Writes: apps/nexus/
  Exclusive: apps/nexus/e2e/
  Verify: VER-010
  Generator: none
- [ ] [TASK-046] GREEN: implement responsive dashboard, calendar, notification, and project-activity views backed by their module facades and generated-client adapters.
  Skill: frontend-engineer
  Depends on: TASK-045
  Writes: apps/nexus/src/app/modules/overview/, apps/nexus/src/app/modules/calendar/, apps/nexus/src/app/modules/notifications/, apps/nexus/src/app/modules/audit/, apps/nexus/src/app/pages/
  Exclusive: apps/nexus/src/app/app.routes.ts
  Verify: VER-010
  Generator: pnpm nx g @nx-clean-architecture/plugin:angular-feature --app=nexus --module=overview --entity=project-summary --useCase=get-overview --kind=query --client=nexus --page=dashboard --no-interactive
- [ ] [TASK-047] REFACTOR: keep derived views read-only and preserve responsive, access-control, calendar, notification, and audit browser tests.
  Skill: frontend-engineer
  Depends on: TASK-046
  Writes: apps/nexus/src/app/modules/overview/, apps/nexus/src/app/modules/calendar/, apps/nexus/src/app/modules/notifications/, apps/nexus/src/app/modules/audit/, apps/nexus/src/app/pages/
  Exclusive: none
  Verify: VER-010
  Generator: none

## Wave 14 — docs and integration

- [ ] [TASK-048] Write the workspace, app, service, and package pages from their matching templates; build and inspect the Zensical sidebar and links.
  Skill: workspace-engineer
  Depends on: TASK-047
  Writes: docs/content/, packages/shared/arch/README.md, packages/frontend/design-system/README.md, packages/frontend/ui/README.md
  Exclusive: docs/project.json, docs/zensical.toml, docs/site/
  Verify: VER-012
  Generator: none
- [ ] [TASK-049] Run integration checks against PostgreSQL, regenerate contracts, verify affected consumers and module boundaries, then record actual quality-gate evidence.
  Skill: workspace-engineer
  Depends on: TASK-048
  Writes: microservices/nexus/, packages/frontend/api-clients/nexus/, apps/nexus/, docs/
  Exclusive: PostgreSQL Testcontainers database, migration sequence, OpenAPI/client generation, Playwright session state
  Verify: VER-013
  Generator: none

## Workflow follow-up

- Archive the change after all tasks and verification evidence are complete and archive approval is given.
