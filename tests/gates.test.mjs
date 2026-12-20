import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { consumer, schema } from './consumer.mjs';

const check = 'bin/check-change.mjs';
const archive = 'bin/archive-change.mjs';

function runNode(cwd, script, args) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, OPENSPEC_TELEMETRY: '0' },
  });
}

test('planning check rejects an empty scope approval and accepts the examples', t => {
  const { root, dir, put } = consumer(t, 'gate-check');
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
    const example = consumer(t, name);
    cpSync(`examples/changes/${name}`, example.dir, { recursive: true });
    const planning = runNode(example.root, join(example.root, schema, check), ['--change', name]);
    assert.equal(planning.status, 0, planning.stderr || planning.stdout);
    const closing = runNode(example.root, join(example.root, schema, check), ['--change', name, '--for', 'archive']);
    assert.notEqual(closing.status, 0);
    assert.match(`${closing.stderr}${closing.stdout}`, /PENDING/);
  }
  assert.equal(existsSync(join(root, schema, archive)), true);
  assert.equal(existsSync(dir), true);
});

test('archive wrapper refuses an incomplete change', t => {
  const { root, put } = consumer(t, 'gate-archive');
  put('proposal.md', '# Proposal\n');
  put('impact.md', '# Impact\n');
  put('scope-approval.md', '# Scope Approval\n');
  const result = runNode(root, join(root, schema, archive), ['--change', 'gate-archive', '--yes']);
  assert.notEqual(result.status, 0);
  assert.equal(existsSync(join(root, 'openspec/changes/gate-archive')), true);
});
