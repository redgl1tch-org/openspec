import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { consumer, schema } from './consumer.mjs';

const routes = {
  proposal: ['change-types/bootstrap', 'change-types/feature', 'change-types/bugfix', 'change-types/refactor'],
  impact: ['architecture/monorepo', 'architecture/packages', 'architecture/design-system', 'conventions/dependencies'],
  specs: [],
  design: ['architecture/frontend', 'architecture/design-system', 'architecture/microservices', 'architecture/packages',
    'conventions/typescript', 'conventions/naming', 'conventions/error-handling'],
  verification: ['testing/frontend', 'testing/backend', 'testing/tdd', 'testing/quality-gates'],
  tasks: ['testing/tdd'],
};

test('rendered prompts route to guidance in the installed schema and preserve approval gates', t => {
  const { root, json, put } = consumer(t, 'routing');
  const prompts = {};
  for (const [id, keys] of Object.entries(routes)) {
    const { instruction, template } = json('instructions', id, '--change', 'routing');
    prompts[id] = instruction;
    assert.equal(template.match(/^# /gm)?.length, 1, `${id} has one document title`);
    for (const key of keys) {
      const path = `references/${key}.md`;
      assert.ok(instruction.includes(path), `${id} must route to ${path}`);
      assert.match(readFileSync(join(root, schema, path), 'utf8'), /^# .+\n[\s\S]*\S/);
    }
    const file = id === 'specs' ? 'specs/customers/spec.md' : `${id}.md`;
    put(file, id === 'tasks' ? '- [ ] 1.1 Check routing\n' : template);
  }
  assert.match(prompts.impact, /scope approval/i);
  assert.match(prompts.design, /scope approval/i);
  assert.match(prompts.tasks, /implementation approval/i);
  const apply = json('instructions', 'apply', '--change', 'routing').instruction;
  assert.match(apply, /implementation approval/i);
  assert.match(apply, /verification\.md/);
  assert.match(apply, /archive approval/i);
  assert.match(apply, /Angular/);
  assert.match(apply, /NestJS/);
  assert.match(apply, /Do not introduce another stack/);

  for (const id of ['proposal', 'impact', 'design']) {
    assert.match(prompts[id], /Angular applications/);
    assert.match(prompts[id], /NestJS microservices/);
    assert.match(prompts[id], /MikroORM/);
    assert.match(prompts[id], /PostgreSQL/);
    assert.match(prompts[id], /typed Result contracts/);
    assert.match(prompts[id], /generated from OpenAPI/);
    assert.match(prompts[id], /Do not ask which framework/);
  }
  assert.match(prompts.impact, /Reuse an\s+existing Result package/);
  assert.match(prompts.impact, /generated client/);
  assert.match(prompts.impact, /Do not copy example project names/);
  assert.match(prompts.impact, /packages\/frontend\/design-system/);
  assert.match(prompts.impact, /packages\/frontend\/ui/);
  assert.match(prompts.design, /design-system/);
  assert.match(prompts.tasks, /ui-ux-pro-max/);
  assert.match(prompts.tasks, /packages\/frontend\/ui/);
  assert.match(apply, /packages\/frontend\/design-system/);
  assert.match(apply, /ui-ux-pro-max/);
  assert.match(apply, /Do not invent tokens or UI/);
});
