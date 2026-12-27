import assert from 'node:assert/strict';
import { appendFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { consumer } from '../helpers/consumer.ts';
import { copyExampleChange } from '../helpers/examples.ts';
import { exampleChangePath } from '../helpers/repo.ts';

for (const name of ['change-email', 'extract-mapper']) {
  test(`strict validation: ${name}`, () => {
    const { dir, run, json, put } = consumer(name);
    const example = exampleChangePath(name);
    assert.ok(existsSync(example), `missing example: ${example}`);
    copyExampleChange(dir, name);
    const skipped = name === 'extract-mapper';
    if (skipped) appendFileSync(join(dir, '.openspec.yaml'), '\nskip_specs: true\n');

    run('validate', name, '--strict');
    const { artifacts } = json('status', '--change', name);
    assert.equal(artifacts.length, 8);
    for (const { id, status } of artifacts) {
      assert.equal(status, skipped && id === 'specs' ? 'skipped' : 'done', id);
    }
    const apply = json('instructions', 'apply', '--change', name);
    assert.equal(apply.state, 'ready');
    assert.equal(apply.progress.complete, 0);
    if (skipped) {
      put('specs/customer-email/spec.md', '# Spec Delta\n');
      assert.throws(() => run('validate', name, '--strict'), /skip_specs/);
    }
  });
}
