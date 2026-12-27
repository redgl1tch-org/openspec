import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'vitest';
import { consumer, schema } from '../helpers/consumer.ts';
import { exampleChangePath } from '../helpers/repo.ts';
import { runNode } from '../helpers/scripts.ts';
import { parallelTasks } from '../helpers/tasks.ts';

test('check-tasks accepts a hybrid wave plan and rejects overlapping independent writes', () => {
  const { root, put } = consumer('graph');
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

test('wrapped task metadata stays inside one OpenSpec checkbox', () => {
  const { json, put } = consumer('track');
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

test('check-tasks rejects a missing or unknown Skill', () => {
  const { root, put } = consumer('skill');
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

test('check-tasks validates Generator only when present', () => {
  const { root, put } = consumer('generator');
  const script = join(root, schema, 'bin/check-tasks.mjs');
  const command = 'pnpm nx g @nx-clean-architecture/plugin:nest-feature --service=customers --module=customers --entity=customer --useCase=create-customer --kind=command --no-interactive';

  put('tasks.md', parallelTasks.replace('  Generator: none\n', ''));
  const omitted = runNode(root, script, ['--change', 'generator']);
  assert.equal(omitted.status, 0, omitted.stderr || omitted.stdout);

  put('tasks.md', parallelTasks.replace('Generator: none', 'Generator: @nx/nest:application'));
  const invalid = runNode(root, script, ['--change', 'generator']);
  assert.notEqual(invalid.status, 0);
  assert.match(`${invalid.stderr}${invalid.stdout}`, /Generator must be none or/);

  put('tasks.md', parallelTasks.replace('Generator: none', `Generator: ${command}`));
  const valid = runNode(root, script, ['--change', 'generator']);
  assert.equal(valid.status, 0, valid.stderr || valid.stdout);
});

test('example task plans pass the task graph check', () => {
  const { root } = consumer('examples');
  for (const name of ['change-email', 'extract-mapper']) {
    const result = runNode(root, join(root, schema, 'bin/check-tasks.mjs'), [
      '--file',
      join(exampleChangePath(name), 'tasks.md'),
    ]);
    assert.equal(result.status, 0, result.stderr || result.stdout);
  }
});
