import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { consumer, schema } from '../helpers/consumer.ts';
import { copyExampleChange } from '../helpers/examples.ts';
import { filledApprovals } from '../helpers/gates.ts';
import { runNode } from '../helpers/scripts.ts';

const check = 'bin/check-change.mjs';
const archive = 'bin/archive-change.mjs';

test('planning check rejects an empty scope approval and accepts the examples', () => {
  const { root, dir, put } = consumer('gate-check');
  const script = join(root, schema, check);
  put('proposal.md', '# Proposal\n');
  put('impact.md', '# Impact\n');
  put('scope-approval.md', '# Scope Approval\n');
  const empty = runNode(root, script, ['--change', 'gate-check']);
  assert.notEqual(empty.status, 0);
  assert.match(`${empty.stderr}${empty.stdout}`, /scope-approval\.md/);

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
  const filled = runNode(root, script, ['--change', 'gate-check']);
  assert.equal(filled.status, 0, filled.stderr || filled.stdout);

  put('scope-approval.md', `# Scope Approval

## Decision
approved

## Approved by
agent

## Scope
Email update for the current customer.

## Date
2026-12-19

## Renewal
`);
  const self = runNode(root, script, ['--change', 'gate-check']);
  assert.notEqual(self.status, 0);

  for (const name of ['change-email', 'extract-mapper']) {
    const example = consumer(name);
    copyExampleChange(example.dir, name);
    const planning = runNode(example.root, join(example.root, schema, check), ['--change', name]);
    assert.equal(planning.status, 0, planning.stderr || planning.stdout);
    const closing = runNode(example.root, join(example.root, schema, check), ['--change', name, '--for', 'archive']);
    assert.notEqual(closing.status, 0);
    assert.match(`${closing.stderr}${closing.stdout}`, /PENDING/);
  }
  assert.equal(existsSync(join(root, schema, archive)), true);
  assert.equal(existsSync(dir), true);
});

test('archive wrapper refuses an incomplete change', () => {
  const { root, put } = consumer('gate-archive');
  put('proposal.md', '# Proposal\n');
  put('impact.md', '# Impact\n');
  put('scope-approval.md', '# Scope Approval\n');
  const result = runNode(root, join(root, schema, archive), ['--change', 'gate-archive', '--yes']);
  assert.notEqual(result.status, 0);
  assert.equal(existsSync(join(root, 'openspec/changes/gate-archive')), true);
});

test('archive check ignores BLOCKED words outside result statuses', () => {
  const { root, put } = consumer('gate-narrative');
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

test('archive check still fails a BLOCKED result status', () => {
  const { root, put } = consumer('gate-status');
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

test('archive check rejects PASSED results with unexecuted evidence', () => {
  const { root, put } = consumer('gate-unexecuted');
  filledApprovals(put);
  put('verification.md', `# Verification

## Verification Plan
Run integration.

## Verification Results

### VER-001 result
- Status: PASSED
- Executed: Not run
- Observed: No product implementation exists
- Deviations: None

### Final outcome
PASSED.
`);
  const result = runNode(root, join(root, schema, check), ['--change', 'gate-unexecuted', '--for', 'archive']);
  assert.notEqual(result.status, 0);
  assert.match(`${result.stderr}${result.stdout}`, /unexecuted or absent evidence/);
});

test('archive check rejects a PASSED final outcome when a result is not PASSED', () => {
  const { root, put } = consumer('gate-final-outcome');
  filledApprovals(put);
  put('verification.md', `# Verification

## Verification Plan
Run integration.

## Verification Results

### VER-001 result
- Status: NOT_APPLICABLE
- Executed: Not run
- Observed: Scope does not require this check
- Deviations: Not applicable to this change

### Final outcome
PASSED.
`);
  const result = runNode(root, join(root, schema, check), ['--change', 'gate-final-outcome', '--for', 'archive']);
  assert.notEqual(result.status, 0);
  assert.match(`${result.stderr}${result.stdout}`, /Final outcome claims PASSED/);
});
