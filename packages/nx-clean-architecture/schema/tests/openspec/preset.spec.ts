import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { onTestFinished, test } from 'vitest';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '../../../../../');
const canonical = join(repo, 'packages/nx-clean-architecture/schema');
const presetFile = join(repo, 'packages/nx-clean-architecture/schema/preset.yaml');
const exampleConfig = join(repo, 'packages/nx-clean-architecture/schema/tests/openspec/examples/config.yaml');

function tempDir(_testContext, prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function run(cwd, ...args) {
  const result = spawnSync('openspec', args, {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      OPENSPEC_TELEMETRY: '0',
      XDG_DATA_HOME: join(cwd, '.data'),
      XDG_CONFIG_HOME: join(cwd, '.config'),
    },
  });
  if (result.error) throw result.error;
  return result;
}

test('preset collection points at the canonical schema and matches example config keys', () => {
  assert.equal(existsSync(join(canonical, 'schema.yaml')), true);
  assert.equal(existsSync(join(canonical, 'references/testing/tdd.md')), true);

  const preset = readFileSync(presetFile, 'utf8');
  const example = readFileSync(exampleConfig, 'utf8');
  assert.match(preset, /^schema: nx-clean-architecture$/m);
  for (const key of ['schema:', 'context:', 'rules:', 'operations:', 'lifecycle:']) {
    assert.match(preset, new RegExp(`^${key}`, 'm'));
    assert.match(example, new RegExp(`^${key}`, 'm'));
  }
  assert.equal(preset, example);
});

test('openspec preset add links the local collection and selects the custom schema', t => {
  const root = tempDir(t, 'nx-schema-preset-');
  const collection = tempDir(t, 'nx-schema-collection-');
  mkdirSync(join(collection, 'schemas'), { recursive: true });
  mkdirSync(join(collection, 'presets'), { recursive: true });
  cpSync(canonical, join(collection, 'schemas/nx-clean-architecture'), { recursive: true });
  copyFileSync(presetFile, join(collection, 'presets/nx-clean-architecture.yaml'));
  const init = run(root, 'init', '--tools', 'none');
  assert.equal(init.status, 0, init.stderr || init.stdout);

  const added = run(root, 'preset', 'add', 'nx-clean-architecture', collection);
  assert.equal(added.status, 0, added.stderr || added.stdout);

  const config = readFileSync(join(root, 'openspec/config.yaml'), 'utf8');
  assert.match(config, /presets:/);
  assert.match(config, /nx-clean-architecture/);

  const created = run(root, 'new', 'change', 'preset-probe');
  assert.equal(created.status, 0, created.stderr || created.stdout);
  const status = JSON.parse(run(root, 'status', '--change', 'preset-probe', '--json').stdout);
  assert.equal(status.schemaName, 'nx-clean-architecture');
  assert.equal(status.artifacts.length, 8);

  const proposal = JSON.parse(run(root, 'instructions', 'proposal', '--change', 'preset-probe', '--json').stdout);
  assert.match(proposal.context, /nx-clean-architecture stack/);
  assert.match(proposal.instruction, /openspec schema which nx-clean-architecture --json/);
});
