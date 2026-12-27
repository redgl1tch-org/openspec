import assert from 'node:assert/strict';
import { test } from 'vitest';
import { tempDir } from '../helpers/fs.ts';
import {
  assertInstallSucceeded,
  installEnv,
  readCommandLog,
  runInstallWithTty,
} from '../helpers/install.ts';
import { writeNxRoot } from '../helpers/nx.ts';
import { fakeTools } from '../helpers/tools.ts';

test('interactive gum steps keep a persistent log after the spinner finishes', () => {
  const root = tempDir('openspec-install-step-logs-');
  writeNxRoot(root);
  const { bin, log } = fakeTools();
  const result = runInstallWithTty(root, installEnv(bin, { OPENSPEC_SCHEMA: 'nx-clean-architecture' }));
  assertInstallSucceeded(result);

  const output = `${result.stdout}\n${result.stderr}`;
  assert.match(output, /Installing schema nx-clean-architecture\.\.\./);
  assert.match(output, /Linking nx-clean-architecture plugin\.\.\./);
  assert.match(readCommandLog(log), /^gum spin /m);
  assert.match(readCommandLog(log), /gum log --level info Installing schema nx-clean-architecture\.\.\./);
  assert.match(readCommandLog(log), /gum log --level info Linking nx-clean-architecture plugin\.\.\./);
});

test('a failed gum step logs the step title and the captured command output', () => {
  const root = tempDir('openspec-install-step-fail-');
  writeNxRoot(root);
  const { bin, log } = fakeTools();
  const result = runInstallWithTty(
    root,
    installEnv(bin, {
      OPENSPEC_SCHEMA: 'nx-clean-architecture',
      OPENSPEC_TEST_FAIL_PNPM: '1',
    })
  );
  assert.notEqual(result.status, 0);
  const output = `${result.stdout}\n${result.stderr}`;
  assert.match(output, /Linking nx-clean-architecture plugin\.\.\./);
  assert.match(output, /pnpm failed for test/);
  assert.match(readCommandLog(log), /^gum spin --spinner dot --title Linking nx-clean-architecture plugin\.\.\./m);
});
