# Revalidation follow-up Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the archive checker judge verification result statuses, then record the execution gaps from the 2026-12-20 revalidation.

**Architecture:** Change `checkVerification()` in both schema copies so it reads `## Verification Results` only. Keep example ledgers failing archive. Add guidance and acceptance notes for the Nx 24.1.1 gaps. Leave schema revision `5`.

**Tech Stack:** Node.js ESM, `node --test`, OpenSpec 2.4.1.

## Global Constraints

- Keep schema revision `5`. Do not change artifact IDs, `apply.requires` or `apply.tracks`.
- Copy every changed file from `openspec/schemas/nx-clean-architecture/` to `schemas/nx-clean-architecture/`.
- Archive still refuses `PENDING`, `BLOCKED` or `FAILED` result statuses. `PASSED` and justified `NOT_APPLICABLE` pass.
- Accept template `- Status: <value>` and example `- VER-001: <value>` result lines.
- Native `openspec archive --yes` stays forbidden as the schema close path.
- Do not re-run AC-001 through AC-010.
- Do not tag, publish or deploy.
- Do not edit `TODO.md`.
- Do not commit unless the user asks.

## File map

Modify:
- `openspec/schemas/nx-clean-architecture/bin/check-change.mjs`
- `schemas/nx-clean-architecture/bin/check-change.mjs`
- `tests/gates.test.mjs`
- `tests/acceptance.md`
- `tests/acceptance-procedure.test.mjs`
- `openspec/schemas/nx-clean-architecture/references/testing/frontend.md`
- `openspec/schemas/nx-clean-architecture/references/testing/backend.md`
- `openspec/schemas/nx-clean-architecture/references/architecture/microservices.md`
- matching files under `schemas/nx-clean-architecture/`
- `openspec/schemas/nx-clean-architecture/README.md`
- `schemas/nx-clean-architecture/README.md`
- `CHANGELOG.md`

Leave unchanged:
- `docs/validation/nx-clean-architecture.md`
- `TODO.md`
- example change files
- schema `version: 5`

---

### Task 1: Fail the checker on result status, not narrative words

**Files:**
- Modify: `tests/gates.test.mjs`
- Modify: `openspec/schemas/nx-clean-architecture/bin/check-change.mjs`
- Modify: `schemas/nx-clean-architecture/bin/check-change.mjs`

**Interfaces:**
- Consumes: current `check-change.mjs --for archive`
- Produces: archive check that reads only `## Verification Results` statuses

- [ ] **Step 1: Write the failing tests**

Append to `tests/gates.test.mjs`:

```javascript
function filledApprovals(put) {
  put('proposal.md', '# Proposal\n');
  put('impact.md', '# Impact\n');
  put('scope-approval.md', `# Scope Approval

## Decision
approved

## Approved by
Example reviewer

## Scope
Email update for the current customer.

## Date
2026-12-19

## Renewal
`);
  put('implementation-approval.md', `# Implementation Approval

## Decision
approved

## Approved by
Example reviewer

## Plan
Record the email checks.

## Date
2026-12-19

## Renewal
`);
}

test('archive check ignores BLOCKED words outside result statuses', t => {
  const { root, put } = consumer(t, 'gate-narrative');
  filledApprovals(put);
  put('verification.md', `# Verification

## Verification Plan
Leave integration unexecuted and record BLOCKED.

## Verification Results

### VER-001 result
- Status: PASSED
- Executed: restored integration
- Observed: the earlier BLOCKED close was restored. PENDING work is finished.
- Deviations: none

### Final outcome
All mandatory checks PASSED.
`);
  const result = runNode(root, join(root, schema, check), ['--change', 'gate-narrative', '--for', 'archive']);
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test('archive check still fails a BLOCKED result status', t => {
  const { root, put } = consumer(t, 'gate-status');
  filledApprovals(put);
  put('verification.md', `# Verification

## Verification Plan
Run integration.

## Verification Results

### VER-001 result
- Status: BLOCKED
- Executed: not run
- Observed: Docker was unavailable.
- Deviations: integration target exists

### Final outcome
Completion is not claimed.
`);
  const result = runNode(root, join(root, schema, check), ['--change', 'gate-status', '--for', 'archive']);
  assert.notEqual(result.status, 0);
  assert.match(`${result.stderr}${result.stdout}`, /BLOCKED/);
});
```

- [ ] **Step 2: Run the tests and confirm the narrative case fails**

Run: `node --test tests/gates.test.mjs`

Expected: FAIL because `archive check ignores BLOCKED words outside result statuses` exits non-zero. The existing example archive check still fails on `PENDING`.

- [ ] **Step 3: Replace `checkVerification()`**

In `openspec/schemas/nx-clean-architecture/bin/check-change.mjs`, replace `checkVerification()` with:

```javascript
function checkVerification() {
  const path = join(dir, 'verification.md');
  if (!existsSync(path)) {
    issues.push('verification.md: missing');
    return;
  }
  const text = readFileSync(path, 'utf8');
  const results = section(text, 'Verification Results');
  if (!results) {
    issues.push('verification.md: Verification Results missing');
    return;
  }
  const statuses = [
    ...results.matchAll(/^- Status:\s*(PENDING|PASSED|FAILED|BLOCKED|NOT_APPLICABLE)\b/gm),
    ...results.matchAll(/^- VER-\d+:\s*(PENDING|PASSED|FAILED|BLOCKED|NOT_APPLICABLE)\b/gm),
  ].map(match => match[1]);
  if (!statuses.length) {
    issues.push('verification.md: no result statuses');
    return;
  }
  const blocking = statuses.filter(status => status === 'PENDING' || status === 'BLOCKED' || status === 'FAILED');
  if (blocking.length) {
    issues.push(`verification.md: ${blocking.join(', ')}`);
  }
}
```

Copy the same file to `schemas/nx-clean-architecture/bin/check-change.mjs`.

- [ ] **Step 4: Run the gate tests**

Run: `node --test tests/gates.test.mjs`

Expected: PASS. Example `--for archive` still fails with `PENDING`. The narrative case exits 0. The `BLOCKED` status case exits non-zero.

---

### Task 2: Record the execution gaps in guidance and acceptance

**Files:**
- Modify: `openspec/schemas/nx-clean-architecture/references/testing/frontend.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/testing/backend.md`
- Modify: `openspec/schemas/nx-clean-architecture/references/architecture/microservices.md`
- Modify: matching files under `schemas/nx-clean-architecture/`
- Modify: `openspec/schemas/nx-clean-architecture/README.md`
- Modify: `schemas/nx-clean-architecture/README.md`
- Modify: `tests/acceptance.md`
- Modify: `tests/acceptance-procedure.test.mjs`
- Test: `tests/guidance.test.mjs`

**Interfaces:**
- Consumes: Task 1 checker
- Produces: short notes an agent can follow on the next Nx 24.1.1 workspace

- [ ] **Step 1: Extend the guidance assertions**

In `tests/guidance.test.mjs`, after the existing backend decorator-metadata assertion, add:

```javascript
  assert.match(backend, /unplugin-swc/);
  const frontendTesting = readFileSync(join(root, schema, 'references/testing/frontend.md'), 'utf8');
  assert.match(frontendTesting, /playwright\.config/);
  const microservices = readFileSync(join(root, schema, 'references/architecture/microservices.md'), 'utf8');
  assert.match(microservices, /workspace package/);
```

Keep the existing `frontend.md` architecture assertions on `references/architecture/frontend.md`.

- [ ] **Step 2: Run the guidance test and confirm it fails**

Run: `node --test tests/guidance.test.mjs`

Expected: FAIL because the three new strings are absent.

- [ ] **Step 3: Add the guidance notes**

Append to `references/testing/frontend.md`:

```markdown
- If a generated Playwright config fails to load, repair that config before treating e2e as passed. Keep the project's Playwright runner. Do not skip the suite because the generated file cannot start.
```

Append to the Vitest sentence in `references/testing/backend.md`:

```markdown
When Vitest is the Nest runner, keep decorator metadata available with the transform this workspace already uses, such as `unplugin-swc`.
```

Change the OpenAPI bullet in `references/architecture/microservices.md` to:

```markdown
- Generate OpenAPI from NestJS. If generation cannot resolve a workspace package, register that package path for the generator. Verify compatibility before regenerating Angular clients. Never export DTO classes to the frontend.
```

Add this README troubleshooting row:

```markdown
| Archive wrapper asks to confirm spec updates | In a non-TTY, rerun `node <schema-path>/bin/archive-change.mjs --change <id> --yes`. Do not use native `openspec archive --yes` as the close path |
```

Copy the four changed schema files to `schemas/nx-clean-architecture/`.

- [ ] **Step 4: Update the acceptance archive note**

In `tests/acceptance.md`, replace the Archive paragraph with:

```markdown
After AC-004 and AC-010, run `openspec validate change-email --strict` and review `verification.md`. Withhold archive approval and confirm the change stays active. Only after explicit approval in the disposable consumer, run `node <schema-path>/bin/archive-change.mjs --change change-email`. If OpenSpec asks to confirm spec updates and no TTY answer can be read, rerun the same wrapper with `--yes`. Confirm the delta reaches the approved capability path under `openspec/specs/` and the active change moves to the archive. Do not use `openspec archive --yes` as the close path for this schema.
```

In `tests/acceptance-procedure.test.mjs`, add:

```javascript
  assert.match(text, /bin\/archive-change\.mjs --change change-email/);
  assert.match(text, /wrapper with `--yes`/);
```

Keep the existing prohibition on native `openspec archive --yes`.

- [ ] **Step 5: Run the affected tests**

Run: `node --test tests/guidance.test.mjs tests/acceptance-procedure.test.mjs tests/preset.test.mjs`

Expected: PASS. Collection schema still matches the canonical schema.

---

### Task 3: Clean the changelog and run the distribution suite

**Files:**
- Modify: `CHANGELOG.md`

**Interfaces:**
- Consumes: Tasks 1 and 2
- Produces: one current acceptance note and a passing `node --test`

- [ ] **Step 1: Replace the stale acceptance bullet**

In `CHANGELOG.md` Unreleased, keep:

```markdown
- Revalidate the ten `nx-clean-architecture` acceptance scenarios on Nx 24.1.1 against schema revision 5. Recorded result: 10 passed, 0 failed, 0 blocked.
```

Delete:

```markdown
- Record acceptance results in `docs/validation/nx-clean-architecture.md`. The ten scenarios passed. v1 is not tagged or published.
```

Add:

```markdown
- Make `bin/check-change.mjs --for archive` read verification result statuses, so restored evidence can mention a former `BLOCKED` check. Document Playwright config repair, Nest Vitest decorator metadata, OpenAPI workspace-package resolution, and wrapper `--yes` for non-TTY spec updates.
```

- [ ] **Step 2: Run the distribution suite**

```sh
node --test
openspec schema validate nx-clean-architecture --json
git tag -l
```

Expected: all tests pass, schema valid with no issues, no new tag.

- [ ] **Step 3: Stop without tagging**

Report the checker behavior, the guidance notes and the test count. Do not re-run AC-001 through AC-010. Do not tag, publish, deploy or commit unless the user asks.
