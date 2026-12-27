import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { tempDir } from '../helpers/fs.ts';
import { assertInstallSucceeded, installEnv, runInstallPiped } from '../helpers/install.ts';
import { writeNxRoot } from '../helpers/nx.ts';
import { fakeTools } from '../helpers/tools.ts';

test('piped installer loads step files the same way curl | bash does', () => {
  const root = tempDir('openspec-install-piped-');
  writeNxRoot(root);
  const { bin } = fakeTools();
  const result = runInstallPiped(root, installEnv(bin, { OPENSPEC_SCHEMA: 'nx-clean-architecture' }));
  assertInstallSucceeded(result);
  assert.equal(existsSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml')), true);
  assert.doesNotMatch(`${result.stderr}\n${result.stdout}`, /setup_tty\.sh: No such file or directory/);
});
