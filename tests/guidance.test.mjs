import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { consumer, schema } from './consumer.mjs';

const routes = {
  proposal: ['change-types/bootstrap', 'change-types/feature', 'change-types/bugfix', 'change-types/refactor'],
  impact: ['architecture/monorepo', 'conventions/dependencies'],
  specs: [],
  design: ['architecture/frontend', 'architecture/microservices', 'architecture/packages',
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
});
