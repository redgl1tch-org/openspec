# Tasks

## Execution
- Mode: serial
- Isolation: one workspace

## Wave 1 — customers-service / customers / persistence

- [ ] [TASK-001] Characterize current reads and writes for AC-001 and AC-002; record passing baseline values in VER-001 before extraction.
  Generator: none
  Skill: backend-engineer
  Depends on: none
  Writes: microservices/customers-service/
  Exclusive: none
  Verify: pnpm nx test customers-service
- [ ] [TASK-002] Extract `toDomain` and `toPersistence` without changing their inputs; compare both directions against VER-001.
  Generator: none
  Skill: backend-engineer
  Depends on: TASK-001
  Writes: microservices/customers-service/
  Exclusive: none
  Verify: pnpm nx test customers-service

## Wave 2 — customers-service / customers / application consumers

- [ ] [TASK-003] Check existing consumers and public exports against NFR-001, record VER-002 and summarize any differences before requesting archive approval.
  Generator: none
  Skill: backend-engineer
  Depends on: TASK-002
  Writes: none
  Exclusive: none
  Verify: pnpm nx test customers-service

## Workflow follow-up

- Archive the change after verification evidence is recorded and archive approval is given.
