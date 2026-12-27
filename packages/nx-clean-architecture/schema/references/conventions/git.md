# Git and commits

Read when planning or applying tasks, committing, isolating parallel worktrees, or recording a Git baseline.

## Conventional Commits

Every apply commit uses Conventional Commits. The subject is lowercase type, optional breaking `!`, scope, colon, space, imperative description, and no trailing period.

```text
<type>(<nx-project>[,<nx-project>...]): <imperative description>

TASK-NNN
```

Allowed types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `build`, `ci`. Map a RED-only test task to `test`, a docs-only task to `docs`, scaffold or tooling to `chore` or `build`, and behavior work to `feat`, `fix` or `refactor` from the change type.

The scope is the Nx project `name` from `pnpm nx show projects` or `project.json`. Do not use the npm package name or the folder path. Resolve names from the task `Writes` paths against real Nx project roots. Do not invent a project name.

- One project: `feat(customers-service): reject duplicate customer emails`
- Several projects in the same task: comma-separated, alphabetical, no spaces: `feat(customers-client,portal): show the updated email`
- No Nx project root in the task writes, such as workspace manifests, the lockfile, or `openspec/` only: use scope `workspace`

Put `TASK-NNN` in the body so the commit traces to the tracked task.

## One commit per task

Each tracked task is one Git commit on the change branch.

1. Finish the task and run `Verify`.
2. Record actual results in `verification.md`.
3. Check that task in `tasks.md`.
4. Stage only that task's writes, tests, docs and those planning updates.
5. Commit with the Conventional Commits subject and `TASK-NNN` body. Confirm with `git log -1`.

Do not skip hooks, amend, force-push or stage unrelated files. If a hook fails, stop and repair. A verification-only task still commits planning updates when those files changed. Do not create an empty commit.

## Parallel Git

Use isolated Git worktrees or branches for concurrent code edits. Repo-local `openspec/` is not an OpenSpec store; do not add `store.checkout` to parallelize this schema. Dedicated store checkouts, when a store exists, isolate planning checkouts only.

Workers return files and evidence. They do not commit on the shared change branch. The coordinator commits each integrated task separately. Do not squash a wave, a RED/GREEN/REFACTOR chain, or several tasks into one commit.

## Lockfile

Commit `pnpm-lock.yaml` with the task that changed it. Install with `pnpm install --frozen-lockfile` for verification.

## Baseline

Record the actual Git SHA before affected checks. Include every changed input in the verification scope.
