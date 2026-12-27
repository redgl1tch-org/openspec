import assert from 'node:assert/strict';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { tempDir } from '../helpers/fs.ts';
import { runOpenSpec } from '../helpers/openspec.ts';
import { exampleConfigPath, schemaRoot } from '../helpers/repo.ts';

const canonical = schemaRoot();
const presetFile = join(canonical, 'preset.yaml');
const exampleConfig = exampleConfigPath();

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

test('openspec preset add links the local collection and selects the custom schema', () => {
  const root = tempDir('nx-schema-preset-');
  const collection = tempDir('nx-schema-collection-');
  mkdirSync(join(collection, 'schemas'), { recursive: true });
  mkdirSync(join(collection, 'presets'), { recursive: true });
  cpSync(canonical, join(collection, 'schemas/nx-clean-architecture'), { recursive: true });
  copyFileSync(presetFile, join(collection, 'presets/nx-clean-architecture.yaml'));
  const init = runOpenSpec(root, 'init', '--tools', 'none');
  assert.equal(init.status, 0, init.stderr || init.stdout);

  const added = runOpenSpec(root, 'preset', 'add', 'nx-clean-architecture', collection);
  assert.equal(added.status, 0, added.stderr || added.stdout);

  const config = readFileSync(join(root, 'openspec/config.yaml'), 'utf8');
  assert.match(config, /presets:/);
  assert.match(config, /nx-clean-architecture/);

  const created = runOpenSpec(root, 'new', 'change', 'preset-probe');
  assert.equal(created.status, 0, created.stderr || created.stdout);
  const status = JSON.parse(runOpenSpec(root, 'status', '--change', 'preset-probe', '--json').stdout);
  assert.equal(status.schemaName, 'nx-clean-architecture');
  assert.equal(status.artifacts.length, 8);

  const proposal = JSON.parse(runOpenSpec(root, 'instructions', 'proposal', '--change', 'preset-probe', '--json').stdout);
  assert.match(proposal.context, /nx-clean-architecture stack/);
  assert.match(proposal.instruction, /openspec schema which nx-clean-architecture --json/);
});
