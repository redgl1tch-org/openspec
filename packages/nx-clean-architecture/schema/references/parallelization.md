# Parallel implementation

Read when writing `tasks.md` or applying an approved plan.

OpenSpec artifact `requires` only gates planning files. `apply.tracks` only reads Markdown checkboxes. Neither field schedules workers, isolates worktrees or merges code. This schema produces a parallel-ready plan. The agent runtime executes it.

## Classify

- `serial`: small, tightly coupled or exploratory work. One task at a time.
- `parallel`: several independent packages with disjoint writes and stable contracts.
- `hybrid`: serial contract and scaffold gates, then independent implementation waves, then serial integration. Default for cross-project work.

Do not split a behavior only to raise the worker count. RED, GREEN and REFACTOR for one behavior stay serial. Setup or scaffolding may precede RED only when RED cannot run without it.

## Task record

Keep one Markdown checkbox per task. OpenSpec wraps the indented lines under that checkbox into the same task until a blank line, heading or next list item.

```markdown
- [ ] [TASK-004] GREEN: implement the command after the failing test.
  Skill: backend-engineer
  Depends on: TASK-003
  Writes: microservices/customers/src/modules/customers/
  Exclusive: none
  Verify: pnpm nx test customers-service
```

- `TASK-NNN` IDs are unique and stable. State the requirement or technical justification and a completion check in the checkbox line.
- `Generator` is optional. When present, it is the exact `pnpm nx g @nx-clean-architecture/plugin:<generator> ... --no-interactive` command with positional names and selected optional arguments, or `none`. Give each scaffold command one task owner; include generated and auto-wired paths in `Writes`, and shared configuration in `Exclusive`. Put scaffolding before tasks that consume it; scaffolding is not behavior implementation or test evidence. Do not rerun aggregate generators from consumer tasks.
- `Skill` is exactly one of `frontend-engineer`, `backend-engineer`, `workspace-engineer` or `art-director`.
- `Depends on` lists real prerequisites, or `none`.
- `Writes` lists paths this task may modify.
- `Exclusive` lists shared resources that cannot be used concurrently, or `none`.
- `Verify` names the command or verification ID.
- Use `none` for empty task fields.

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

A worker receives only: task ID, `Skill`, checkbox outcome, relevant spec and design slices, owned writes, fixed contracts, allowed commands, the named skill, selected shared schema guides, and the verification command.

Workers return changed files, test evidence and blockers. They do not edit `tasks.md`, `verification.md`, `design.md` or other change artifacts.

Isolate concurrent code edits and commit each completed task per [git.md](conventions/git.md). Repo-local `openspec/` is not an OpenSpec store; do not add `store.checkout` to parallelize this schema.

## Integration

Integrate one completed task at a time: merge, rerun focused tests, then affected tests, then record combined evidence. Per-worker passes are not completion. Mark a checkbox and create that task's commit only after the integrated result meets `Verify`. Follow [git.md](conventions/git.md). After the wave, rerun affected tests for the combined wave.
