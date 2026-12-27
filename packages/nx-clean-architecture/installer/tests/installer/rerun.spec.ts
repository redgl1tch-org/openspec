import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { tempDir } from '../helpers/fs.ts';
import { assertInstallSucceeded, installEnv, runInstall } from '../helpers/install.ts';
import { writeNxRoot } from '../helpers/nx.ts';
import { fakeTools } from '../helpers/tools.ts';

test('re-running the installer refreshes the schema and keeps existing specs', () => {
  const root = tempDir('openspec-install-rerun-');
  writeNxRoot(root);
  const { bin } = fakeTools();
  const env = installEnv(bin, { OPENSPEC_SCHEMA: 'nx-clean-architecture' });

  const first = runInstall(root, env);
  assertInstallSucceeded(first);
  const firstConfig = readFileSync(join(root, 'openspec/config.yaml'), 'utf8');
  assert.match(firstConfig, /Angular 22 applications/);
  writeFileSync(join(root, 'openspec/specs/keep.md'), 'keep\n');
  writeFileSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml'), 'stale\n');

  const second = runInstall(root, env);
  assertInstallSucceeded(second);
  assert.equal(readFileSync(join(root, 'openspec/specs/keep.md'), 'utf8'), 'keep\n');
  assert.match(
    readFileSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml'), 'utf8'),
    /^name: nx-clean-architecture$/m
  );
  assert.equal(readFileSync(join(root, 'openspec/config.yaml'), 'utf8'), firstConfig);
});
