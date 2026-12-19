import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { consumer } from './consumer.mjs';

const graph = [
  ['proposal', 'proposal.md', []],
  ['impact', 'impact.md', ['proposal']],
  ['specs', 'specs/customers/spec.md', ['impact']],
  ['design', 'design.md', ['impact', 'specs']],
  ['verification', 'verification.md', ['specs', 'design']],
  ['tasks', 'tasks.md', ['design', 'verification']],
];

for (const skipSpecs of [false, true]) {
  test(skipSpecs ? 'no-delta refactor' : 'feature with a delta', t => {
    const { dir, json, put, run } = consumer(t, 'probe');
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
      assert.equal(artifact.status, 'ready', id);
      const { template, instruction } = prompt(id);
      assert.match(template, /^# /);
      assert.ok(instruction.trim());
      put(file, id === 'tasks' ? '# Tasks\n' : template);
    }

    assert.equal(prompt('apply').state, 'blocked');
    put('tasks.md', '# Tasks\n\n- [ ] 1.1 Verify the fixture.\n');
    assert.equal(prompt('apply').state, 'ready');
    put('tasks.md', '# Tasks\n\n- [x] 1.1 Verify the fixture.\n');
    assert.equal(prompt('apply').state, 'all_done');
  });
}
