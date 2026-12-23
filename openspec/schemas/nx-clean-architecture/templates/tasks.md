# Tasks

<!-- Classify serial, parallel or hybrid. Waves follow real dependencies.
     Each tracked task is one checkbox plus wrapped Skill, Depends on, Writes, Exclusive and Verify lines.
     Skill is exactly one of frontend-engineer, backend-engineer, workspace-engineer or art-director.
     Keep TASK IDs stable. No blank line inside a task.
     Each completed task becomes one Conventional Commit scoped to the Nx project name, including the tests and documentation it owes.
     Each wave lands the tests and documentation its own work calls for.
     A final wave is for integration checks only. -->

## Execution
- Mode: <!-- serial | parallel | hybrid -->
- Isolation: <!-- one workspace | per-worker worktree -->

## Wave 1 — <!-- contracts, scaffolding or other serial gates -->

- [ ] [TASK-001] RED: <!-- reproduce the missing behavior (REQ-001, AC-001); record the intended failure in VER-001. -->
  Skill: <!-- frontend-engineer | backend-engineer | workspace-engineer | art-director -->
  Depends on: none
  Writes: <!-- owned paths -->
  Exclusive: none
  Verify: <!-- command or VER-001 -->
- [ ] [TASK-002] GREEN: <!-- implement REQ-001; confirm the expected result in VER-001. -->
  Skill: <!-- same skill as the matching RED task -->
  Depends on: TASK-001
  Writes: <!-- owned paths -->
  Exclusive: none
  Verify: <!-- command or VER-001 -->
- [ ] [TASK-003] REFACTOR: <!-- review boundaries; rerun the suite and update VER-001. -->
  Skill: <!-- same skill as the matching RED task -->
  Depends on: TASK-002
  Writes: <!-- owned paths -->
  Exclusive: none
  Verify: <!-- command or VER-001 -->

## Wave 2 — <!-- independent implementation with disjoint writes -->

<!-- Add tasks only when write paths and exclusive resources do not overlap. -->

## Wave 3 — <!-- Integration checks -->

<!-- Numbered tasks only for checks that span earlier waves. Use workspace-engineer. Do not defer tests or docs an earlier wave owed. -->

## Workflow follow-up

- Archive the change after verification evidence is recorded and archive approval is given.
