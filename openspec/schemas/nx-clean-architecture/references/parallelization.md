# Parallel implementation

Read when writing `tasks.md` or applying an approved plan.

OpenSpec artifact `requires` only gates planning files. `apply.tracks` only reads Markdown checkboxes. Neither field schedules workers, isolates worktrees or merges code. This schema produces a parallel-ready plan. The agent runtime executes it.

## Classify

- `serial`: small, tightly coupled or exploratory work. One task at a time.
- `parallel`: several independent packages with disjoint writes and stable contracts.
- `hybrid`: serial contract and scaffold gates, then independent implementation waves, then serial integration. Default for cross-project work.

Do not split a behavior only to raise the worker count. RED, GREEN and REFACTOR for one behavior stay serial.

## Task record

Keep one Markdown checkbox per task. OpenSpec wraps the indented lines under that checkbox into the same task until a blank line, heading or next list item.

```markdown
- [ ] [TASK-004] GREEN: implement the command after the failing test.
  Depends on: TASK-003
  Writes: microservices/customers/src/modules/customers/
  Exclusive: none
  Verify: pnpm nx test customers-service
```

- `TASK-NNN` IDs are unique and stable.
- `Depends on` lists real prerequisites, or `none`.
- `Writes` lists paths this task may modify.
- `Exclusive` lists shared resources that cannot be used concurrently, or `none`.
- `Verify` names the command or verification ID.

## Waves and conflicts

Put a task in a later wave when it consumes another task's result. Independent tasks in the same wave must have disjoint `Writes` and `Exclusive` sets.

Serialize or give one owner:

- root `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` and `nx.json`
- OpenAPI documents and generated clients
- database migration sequences
- `packages/frontend/design-system` tokens
- public `src/index.ts` exports
- `docs/project.json`, `docs/zensical.toml` and other docs project config
- shared Testcontainers databases, ports and Playwright session state

Provider contract, then client generation, then consumer UI remain a serial chain. Design system, then `packages/frontend/ui`, then application UI remain a serial chain.

`docs/content` page edits stay with the wave that caused them. The docs project scaffold is exclusive.

## Handoff

The coordinator owns planning files and wave integration.

A worker receives only: task ID, checkbox outcome, relevant spec and design slices, owned writes, fixed contracts, allowed commands, selected schema guides, and the verification command.

Workers return changed files, test evidence and blockers. They do not edit `tasks.md`, `verification.md`, `design.md` or other change artifacts.

Use isolated Git worktrees or branches for concurrent code edits. Repo-local `openspec/` is not an OpenSpec store; do not add `store.checkout` to parallelize this schema. Dedicated store checkouts, when a store exists, isolate planning checkouts only.

## Commits

Each tracked task is one Git commit on the change branch.

1. Finish the task and run `Verify`.
2. Record actual results in `verification.md`.
3. Check that task in `tasks.md`.
4. Commit only that task's writes, tests, docs and those planning updates.
5. Put `TASK-NNN` in the commit message. Confirm with `git log -1`.

Do not skip hooks, amend, force-push or stage unrelated files. If the commit fails, stop and repair. A verification-only task still commits planning updates when those files changed. Do not create an empty commit.

Workers return files and evidence. They do not commit on the shared change branch. The coordinator commits each integrated task separately. Do not squash a wave, a RED/GREEN/REFACTOR chain, or several tasks into one commit.

## Integration

Integrate one completed task at a time: merge, rerun focused tests, then affected tests, then record combined evidence. Per-worker passes are not completion. Mark a checkbox and create that task's commit only after the integrated result meets `Verify`. After the wave, rerun affected tests for the combined wave.
