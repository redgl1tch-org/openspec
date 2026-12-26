import assert from 'node:assert/strict';
import { appendFileSync, cpSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { consumer } from './consumer.mjs';

for (const name of ['change-email', 'extract-mapper']) {
  test(`strict validation: ${name}`, t => {
    const { dir, run, json, put } = consumer(t, name);
    const example = `packages/nx-clean-architecture/schema/tests/openspec/examples/changes/${name}`;
    assert.ok(existsSync(example), `missing example: ${example}`);
    cpSync(example, dir, { recursive: true });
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
