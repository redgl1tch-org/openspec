import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { tempDir } from '../helpers/fs.ts';
import { installEnv, runInstall } from '../helpers/install.ts';
import { writeNxRoot } from '../helpers/nx.ts';
import { fakeTools } from '../helpers/tools.ts';

test('non-interactive install without OPENSPEC_SCHEMA fails and asks for the schema', () => {
  const root = tempDir('openspec-install-noschema-');
  writeNxRoot(root);
  const { bin } = fakeTools();
  const result = runInstall(root, installEnv(bin));
  assert.notEqual(result.status, 0);
  assert.match(`${result.stderr}\n${result.stdout}`, /OPENSPEC_SCHEMA|schema/i);
  assert.equal(existsSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml')), false);
});
