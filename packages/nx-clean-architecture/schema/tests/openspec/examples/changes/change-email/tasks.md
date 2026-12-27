# Tasks

## Execution
- Mode: hybrid
- Isolation: one workspace

## Wave 1 — customers-service / customers / application and infrastructure

- [ ] [TASK-001] RED: prove command and HTTP tests fail for the missing update and duplicate rejection (REQ-001, REQ-002, VER-001).
  Generator: none
  Skill: backend-engineer
  Depends on: none
  Writes: microservices/customers-service/
  Exclusive: none
  Verify: pnpm nx test customers-service
- [ ] [TASK-002] GREEN: implement the command, repository and HTTP operation; verify persisted outcomes and rollback in VER-001.
  Generator: none
  Skill: backend-engineer
  Depends on: TASK-001
  Writes: microservices/customers-service/
  Exclusive: none
  Verify: pnpm nx test customers-service
- [ ] [TASK-003] REFACTOR: isolate conflict mapping and document responses in OpenAPI; rerun VER-001.
  Generator: none
  Skill: backend-engineer
  Depends on: TASK-002
  Writes: microservices/customers-service/
  Exclusive: openapi:customers-service
  Verify: pnpm nx test customers-service

## Wave 2 — customers-client / customers / generated contract

- [ ] [TASK-004] Compare contracts, regenerate the client twice and check the read consumer for NFR-001 (VER-002).
  Generator: none
  Skill: frontend-engineer
  Depends on: TASK-003
  Writes: packages/frontend/api-clients/customers-service/
  Exclusive: generated-client:customers-service
  Verify: pnpm nx test customers-client

## Wave 3 — portal / profile / application, HTTP, state and UI

- [ ] [TASK-005] RED: demonstrate missing facade, form and reload behavior for REQ-001 and REQ-002 (VER-003, VER-004).
  Generator: none
  Skill: frontend-engineer
  Depends on: TASK-004
  Writes: apps/portal/
  Exclusive: none
  Verify: pnpm nx test portal
- [ ] [TASK-006] GREEN: connect the command, adapter, facade and editor; prove success, conflict and outage handling (VER-003, VER-004).
  Generator: none
  Skill: frontend-engineer
  Depends on: TASK-005
  Writes: apps/portal/
  Exclusive: none
  Verify: pnpm nx test portal
- [ ] [TASK-007] REFACTOR: review presentation boundaries, update profile help and rerun VER-003.
  Generator: none
  Skill: frontend-engineer
  Depends on: TASK-006
  Writes: apps/portal/, docs/content/apps/portal/
  Exclusive: none
  Verify: pnpm nx test portal

## Wave 4 — Workspace / profile / acceptance

- [ ] [TASK-008] Verify AC-001, AC-002 and NFR-001 across consumers, record VER-001 through VER-004 and present the results before archive approval.
  Generator: none
  Skill: workspace-engineer
  Depends on: TASK-007
  Writes: none
  Exclusive: none
  Verify: pnpm nx affected -t test

## Workflow follow-up

- Archive the change after verification evidence is recorded and archive approval is given.
