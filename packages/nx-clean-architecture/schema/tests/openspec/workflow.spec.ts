import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { consumer } from '../helpers/consumer.ts';

const graph = [
  ['proposal', 'proposal.md', []],
  ['impact', 'impact.md', ['proposal']],
  ['scope-approval', 'scope-approval.md', ['proposal', 'impact']],
  ['specs', 'specs/customers/spec.md', ['scope-approval']],
  ['design', 'design.md', ['scope-approval', 'specs']],
  ['verification', 'verification.md', ['specs', 'design']],
  ['tasks', 'tasks.md', ['design', 'verification']],
  ['implementation-approval', 'implementation-approval.md', ['tasks']],
];

for (const skipSpecs of [false, true]) {
  test(skipSpecs ? 'no-delta refactor' : 'feature with a delta', () => {
    const { dir, json, put, run } = consumer('probe');
    run('schema', 'validate', 'nx-clean-architecture');
    const status = () => json('status', '--change', 'probe');
    const prompt = id => json('instructions', id, '--change', 'probe');
    if (skipSpecs) {
      appendFileSync(join(dir, '.openspec.yaml'), '\nskip_specs: true\n');
    }

    const initial = status();
    assert.equal(initial.schemaName, 'nx-clean-architecture');
    assert.deepEqual([...initial.applyRequires].sort(), graph.map(([id]) => id).sort());
    assert.equal(initial.artifacts.length, graph.length);

    for (const [id, file, requires] of graph) {
      const artifact = status().artifacts.find(item => item.id === id);
      assert.deepEqual([...artifact.requires].sort(), [...requires].sort());
      if (skipSpecs && id === 'specs') {
        assert.equal(artifact.status, 'skipped');
        continue;
      }
      if (id === 'implementation-approval') {
        continue;
      }
      assert.equal(artifact.status, 'ready', id);
      const { template, instruction } = prompt(id);
      assert.match(template, /^# /);
      assert.ok(instruction.trim());
      put(file, id === 'tasks' ? '# Tasks\n' : template);
      if (id === 'impact') {
        const afterImpact = status();
        assert.equal(afterImpact.artifacts.find(item => item.id === 'scope-approval').status, 'ready');
        assert.equal(
          afterImpact.artifacts.find(item => item.id === 'specs').status,
          skipSpecs ? 'skipped' : 'blocked',
        );
        assert.equal(afterImpact.artifacts.find(item => item.id === 'design').status, 'blocked');
      }
      if (id === 'scope-approval' && skipSpecs) {
        assert.equal(status().artifacts.find(item => item.id === 'design').status, 'ready');
      }
    }

    assert.equal(prompt('apply').state, 'blocked');
    put('tasks.md', '# Tasks\n\n- [ ] 1.1 Verify the fixture.\n');
    assert.equal(status().artifacts.find(item => item.id === 'implementation-approval').status, 'ready');
    assert.equal(prompt('apply').state, 'blocked');
    const { template, instruction } = prompt('implementation-approval');
    assert.match(template, /^# /);
    assert.ok(instruction.trim());
    put('implementation-approval.md', template);
    assert.equal(prompt('apply').state, 'ready');
    put('tasks.md', '# Tasks\n\n- [x] 1.1 Verify the fixture.\n');
    assert.equal(prompt('apply').state, 'all_done');
  });
}
