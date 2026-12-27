import assert from 'node:assert/strict';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { tempDir } from '../helpers/fs.ts';
import { assertInstallSucceeded, installEnv, runInstall } from '../helpers/install.ts';
import { writeNxRoot } from '../helpers/nx.ts';
import { fakeTools, pathWithoutGum } from '../helpers/tools.ts';

test('non-interactive install succeeds when gum is missing and gum install is skipped', () => {
  const root = tempDir('openspec-install-nogum-');
  writeNxRoot(root);
  const { bin } = fakeTools();
  rmSync(join(bin, 'gum'));
  const result = runInstall(
    root,
    installEnv(bin, {
      PATH: pathWithoutGum(bin),
      OPENSPEC_SCHEMA: 'nx-clean-architecture',
    })
  );
  assertInstallSucceeded(result);
  assert.equal(existsSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml')), true);
  const gumlessConfig = readFileSync(join(root, 'openspec/config.yaml'), 'utf8');
  assert.match(gumlessConfig, /^schema: nx-clean-architecture$/m);
  assert.match(gumlessConfig, /Angular 22 applications/);
  assert.match(gumlessConfig, /^operations:$/m);
  assert.match(gumlessConfig, /^lifecycle:$/m);
});
