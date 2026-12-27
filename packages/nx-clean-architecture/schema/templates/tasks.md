# Tasks

<!-- Classify serial, parallel or hybrid. Waves follow real dependencies.
     Each tracked task is one checkbox plus wrapped Skill, Depends on, Writes, Exclusive and Verify lines.
     Add Generator only when scaffolding is needed: exact plugin command with --no-interactive, or none.
     Give each scaffold command one owner; include generated and auto-wired files in Writes. Scaffold before consumers; it is not behavior or test evidence.
     Skill is exactly one of frontend-engineer, backend-engineer, workspace-engineer or art-director.
     Keep TASK IDs stable. No blank line inside a task.
     Each completed task becomes one Conventional Commit scoped to the Nx project name, including the tests and documentation it owes.
     Each wave lands the tests and documentation its own work calls for.
     A final wave is for integration checks only. -->

## Execution
- Mode: <!-- serial | parallel | hybrid -->
- Isolation: <!-- one workspace | per-worker worktree -->

## Wave 1 — <!-- contracts, scaffolding or other serial gates -->

- [ ] [TASK-001] <!-- outcome and requirement or technical justification -->
  <!-- Optional: Generator: exact pnpm nx g @nx-clean-architecture/plugin:<generator> ... --no-interactive | none -->
  Skill: <!-- frontend-engineer | backend-engineer | workspace-engineer | art-director -->
  Depends on: none
  Writes: <!-- owned paths -->
  Exclusive: none
  Verify: <!-- command or VER-001 -->
<!-- Add RED, GREEN and REFACTOR tasks only when the change alters observable behavior. Keep them serial with the same Skill. -->

## Wave 2 — <!-- independent implementation with disjoint writes -->

<!-- Add tasks only when write paths and exclusive resources do not overlap. -->

## Wave 3 — <!-- Integration checks -->

<!-- Numbered tasks only for checks that span earlier waves. Use workspace-engineer. Do not defer tests or docs an earlier wave owed. -->

## Workflow follow-up

- Archive the change after verification evidence is recorded and archive approval is given.
