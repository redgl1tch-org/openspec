import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'vitest';
import { consumer, schema } from './consumer';

const repo = join(dirname(fileURLToPath(import.meta.url)), '../../../../../');

function runNode(cwd, script, args) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd,
    encoding: 'utf8',
  });
}

const parallelTasks = `# Tasks

## Execution
- Mode: hybrid
- Isolation: per-worker worktree

## Wave 1 — contracts

- [ ] [TASK-001] RED: prove the missing command fails (REQ-001, VER-001).
  Generator: none
  Skill: backend-engineer
  Depends on: none
  Writes: microservices/customers/
  Exclusive: none
  Verify: pnpm nx test customers-service
- [ ] [TASK-002] GREEN: implement the command (REQ-001, VER-001).
  Generator: none
  Skill: backend-engineer
  Depends on: TASK-001
  Writes: microservices/customers/
  Exclusive: none
  Verify: pnpm nx test customers-service

## Wave 2 — independent consumers

- [ ] [TASK-003] Update the portal adapter after the contract is stable.
  Generator: none
  Skill: frontend-engineer
  Depends on: TASK-002
  Writes: apps/portal/src/app/modules/profile/
  Exclusive: none
  Verify: pnpm nx test portal
- [ ] [TASK-004] Update the admin adapter after the contract is stable.
  Generator: none
  Skill: frontend-engineer
  Depends on: TASK-002
  Writes: apps/admin/src/app/modules/profile/
  Exclusive: none
  Verify: pnpm nx test admin

## Wave 3 — integration

- [ ] [TASK-005] Verify AC-001 across consumers and record VER-001.
  Generator: none
  Skill: workspace-engineer
  Depends on: TASK-003, TASK-004
  Writes: none
  Exclusive: none
  Verify: pnpm nx affected -t test

## Workflow follow-up

- Archive the change after verification evidence is recorded and archive approval is given.
`;

test('check-tasks accepts a hybrid wave plan and rejects overlapping independent writes', t => {
  const { root, put } = consumer(t, 'graph');
  const script = join(root, schema, 'bin/check-tasks.mjs');
  put('tasks.md', parallelTasks);
  const ok = runNode(root, script, ['--change', 'graph']);
  assert.equal(ok.status, 0, ok.stderr || ok.stdout);

  put('tasks.md', parallelTasks.replace(
    'Writes: apps/admin/src/app/modules/profile/',
    'Writes: apps/portal/src/app/modules/profile/',
  ));
  const conflict = runNode(root, script, ['--change', 'graph']);
  assert.notEqual(conflict.status, 0);
  assert.match(`${conflict.stderr}${conflict.stdout}`, /share Writes/);
});

test('wrapped task metadata stays inside one OpenSpec checkbox', t => {
  const { json, put } = consumer(t, 'track');
  put('proposal.md', '# Proposal\n');
  put('impact.md', '# Impact\n');
  put('scope-approval.md', '# Scope Approval\n');
  put('specs/customers/spec.md', '# Spec Delta\n');
  put('design.md', '# Design\n');
  put('verification.md', '# Verification\n');
  put('tasks.md', parallelTasks);
  put('implementation-approval.md', '# Implementation Approval\n');
  const apply = json('instructions', 'apply', '--change', 'track');
  assert.equal(apply.progress.total, 5);
  assert.equal(apply.tasks.length, 5);
  assert.match(apply.tasks[0].description, /Skill: backend-engineer/);
  assert.match(apply.tasks[0].description, /Generator: none/);
  assert.match(apply.tasks[0].description, /Depends on: none/);
});

test('check-tasks rejects a missing or unknown Skill', t => {
  const { root, put } = consumer(t, 'skill');
  const script = join(root, schema, 'bin/check-tasks.mjs');

  put('tasks.md', parallelTasks.replace('  Skill: backend-engineer\n', ''));
  const missing = runNode(root, script, ['--change', 'skill']);
  assert.notEqual(missing.status, 0);
  assert.match(`${missing.stderr}${missing.stdout}`, /missing Skill/);

  put('tasks.md', parallelTasks.replace('Skill: backend-engineer', 'Skill: frontend-design'));
  const unknown = runNode(root, script, ['--change', 'skill']);
  assert.notEqual(unknown.status, 0);
  assert.match(`${unknown.stderr}${unknown.stdout}`, /unknown Skill/);
});

test('check-tasks requires an explicit valid Generator command or none', t => {
  const { root, put } = consumer(t, 'generator');
  const script = join(root, schema, 'bin/check-tasks.mjs');
  const command = 'pnpm nx g @nx-clean-architecture/plugin:nest-feature --service=customers --module=customers --entity=customer --useCase=create-customer --kind=command --no-interactive';

  put('tasks.md', parallelTasks.replace('  Generator: none\n', ''));
  const missing = runNode(root, script, ['--change', 'generator']);
  assert.notEqual(missing.status, 0);
  assert.match(`${missing.stderr}${missing.stdout}`, /missing Generator/);

  put('tasks.md', parallelTasks.replace('Generator: none', 'Generator: @nx/nest:application'));
  const invalid = runNode(root, script, ['--change', 'generator']);
  assert.notEqual(invalid.status, 0);
  assert.match(`${invalid.stderr}${invalid.stdout}`, /Generator must be none or/);

  put('tasks.md', parallelTasks.replace('Generator: none', `Generator: ${command}`));
  const valid = runNode(root, script, ['--change', 'generator']);
  assert.equal(valid.status, 0, valid.stderr || valid.stdout);
});

test('example task plans pass the task graph check', t => {
  const { root } = consumer(t, 'examples');
  for (const name of ['change-email', 'extract-mapper']) {
    const result = spawnSync(process.execPath, [
      join(root, schema, 'bin/check-tasks.mjs'),
      '--file',
      join(repo, 'packages/nx-clean-architecture/schema/tests/openspec/examples/changes', name, 'tasks.md'),
    ], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout);
  }
});
