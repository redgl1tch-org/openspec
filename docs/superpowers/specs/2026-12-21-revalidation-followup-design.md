# Revalidation follow-up

Date: 2026-12-21
Status: awaiting user review
Depends on: 2026-12-20 Nx 24.1.1 revalidation, schema revision 5

## Goal

Repair the archive checker so it reads verification result statuses, then record the execution gaps found in that run. Do not re-run AC-001 through AC-010. Do not tag, publish or deploy.

## Why

The ten scenarios passed. Two follow-ups are still required:

1. `bin/check-change.mjs --for archive` searches the whole `verification.md` for `PENDING`, `BLOCKED` or `FAILED`. AC-009 had to rewrite restored evidence so those words would not remain in the narrative.
2. `CHANGELOG.md` still has the 2026-12-19 acceptance bullet beside the 2026-12-20 revalidation bullet.

The same run also hit undocumented workspace gaps: generated Playwright config failed to load, Nest Vitest needed decorator metadata, OpenAPI generation could not resolve `@consumer/result`, and the archive wrapper needed `--yes` in a non-TTY when specs changed.

## Decisions

- Keep schema revision `5`. The schema is unpublished.
- Keep the eight-artifact graph, checker path and wrapper path.
- Archive still fails when any result status is `PENDING`, `BLOCKED` or `FAILED`.
- Archive succeeds when every result status is `PASSED` or justified `NOT_APPLICABLE`, even if the plan or observed text mentions a former failure.
- Accept both result forms already used in this tree: template `- Status: PASSED` and example `- VER-001: PENDING`.
- Copy every changed schema file from `openspec/schemas/nx-clean-architecture/` to `schemas/nx-clean-architecture/`.
- Document `bin/archive-change.mjs --change <id> --yes` as the wrapper confirmation path. Native `openspec archive --yes` stays forbidden as the schema close path.
- Guide notes stay short. Do not add a new reference file.
- Do not commit unless the user asks.

## Out of scope

- Re-running the ten acceptance scenarios
- Detecting a stale `implementation-approval.md` after a plan change
- Removing the native `openspec archive --yes` bypass
- Independent human review
- `TODO.md`
- Tagging, publishing or deploying

## Success

- A passing verification ledger can mention `BLOCKED` in observed text and still pass `--for archive`.
- A ledger with `- Status: BLOCKED` or `- VER-001: PENDING` still fails.
- `node --test` passes.
- Changelog has one current acceptance note.
- Guidance names the Playwright, Vitest metadata, OpenAPI path and wrapper `--yes` cases.
