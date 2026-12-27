export const parallelTasks = `# Tasks

## Execution
- Mode: hybrid
- Isolation: per-worker worktree

## Wave 1 — contracts

- [ ] [TASK-001] RED: prove the missing command fails (REQ-001, VER-001).
  Generator: none
  Skill: backend-engineer
  Depends on: none
  Writes: microservices/customers/
  Exclusive: none
  Verify: pnpm nx test customers-service
- [ ] [TASK-002] GREEN: implement the command (REQ-001, VER-001).
  Generator: none
  Skill: backend-engineer
  Depends on: TASK-001
  Writes: microservices/customers/
  Exclusive: none
  Verify: pnpm nx test customers-service

## Wave 2 — independent consumers

- [ ] [TASK-003] Update the portal adapter after the contract is stable.
  Generator: none
  Skill: frontend-engineer
  Depends on: TASK-002
  Writes: apps/portal/src/app/modules/profile/
  Exclusive: none
  Verify: pnpm nx test portal
- [ ] [TASK-004] Update the admin adapter after the contract is stable.
  Generator: none
  Skill: frontend-engineer
  Depends on: TASK-002
  Writes: apps/admin/src/app/modules/profile/
  Exclusive: none
  Verify: pnpm nx test admin

## Wave 3 — integration

- [ ] [TASK-005] Verify AC-001 across consumers and record VER-001.
  Generator: none
  Skill: workspace-engineer
  Depends on: TASK-003, TASK-004
  Writes: none
  Exclusive: none
  Verify: pnpm nx affected -t test

## Workflow follow-up

- Archive the change after verification evidence is recorded and archive approval is given.
`;
