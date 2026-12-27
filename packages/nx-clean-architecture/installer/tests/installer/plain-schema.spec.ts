import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { tempDir } from '../helpers/fs.ts';
import { assertInstallSucceeded, installEnv, readCommandLog, runInstall } from '../helpers/install.ts';
import { writePlainWorkflowSource } from '../helpers/plain-schema.ts';
import { fakeTools } from '../helpers/tools.ts';

test('a non-Nx schema skips the Nx workspace check and create-nx-workspace', () => {
  const root = tempDir('openspec-install-plain-');
  const source = writePlainWorkflowSource();
  const { bin, log } = fakeTools();
  const result = runInstall(
    root,
    installEnv(bin, {
      OPENSPEC_SCHEMA: 'plain-workflow',
      OPENSPEC_SCHEMAS_SOURCE: source,
    })
  );
  assertInstallSucceeded(result);
  assert.equal(existsSync(join(root, 'nx.json')), false);
  assert.equal(existsSync(join(root, 'openspec/schemas/plain-workflow/schema.yaml')), true);
  const plainConfig = readFileSync(join(root, 'openspec/config.yaml'), 'utf8');
  assert.match(plainConfig, /^schema: plain-workflow$/m);
  assert.doesNotMatch(plainConfig, /Angular 22 applications/);
  assert.doesNotMatch(readCommandLog(log), /pnpx create-nx-workspace/);
  assert.doesNotMatch(readCommandLog(log), /ui-ux-pro-max-skill/);
  assert.doesNotMatch(readCommandLog(log), /anthropics\/skills/);
  assert.equal(existsSync(join(root, '.agents/skills/design-system/SKILL.md')), false);
  assert.equal(existsSync(join(root, '.agents/skills/frontend-design/SKILL.md')), false);
  for (const name of ['frontend-engineer', 'backend-engineer', 'workspace-engineer', 'art-director']) {
    assert.equal(existsSync(join(root, `.agents/skills/${name}/SKILL.md`)), false);
  }
});
