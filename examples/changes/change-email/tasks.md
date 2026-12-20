# Tasks

## 1. customers-service / customers / application and infrastructure

- [ ] 1.1 [TASK-001] RED: prove command and HTTP tests fail for the missing update and duplicate rejection (REQ-001, REQ-002, VER-001).
- [ ] 1.2 [TASK-002] GREEN: after TASK-001 implement the command, repository and HTTP operation; verify persisted outcomes and rollback in VER-001.
- [ ] 1.3 [TASK-003] REFACTOR: after TASK-002 isolate conflict mapping and document responses in OpenAPI; rerun VER-001.

## 2. customers-client / customers / generated contract

- [ ] 2.1 [TASK-004] After TASK-003 compare contracts, regenerate the client twice and check the read consumer for NFR-001 (VER-002).

## 3. portal / profile / application, HTTP, state and UI

- [ ] 3.1 [TASK-005] RED: after TASK-004 demonstrate missing facade, form and reload behavior for REQ-001 and REQ-002 (VER-003, VER-004).
- [ ] 3.2 [TASK-006] GREEN: after TASK-005 connect the command, adapter, facade and editor; prove success, conflict and outage handling (VER-003, VER-004).
- [ ] 3.3 [TASK-007] REFACTOR: after TASK-006 review presentation boundaries, update profile help and rerun VER-003.

## 4. Workspace / profile / acceptance

- [ ] 4.1 [TASK-008] After TASK-007 verify AC-001, AC-002 and NFR-001 across consumers, record VER-001 through VER-004 and present the results before archive approval.

## Workflow follow-up

- Archive the change after verification evidence is recorded and archive approval is given.
