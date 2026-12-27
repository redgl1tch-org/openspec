import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';
import { tempDir } from '../helpers/fs.ts';
import { assertInstallSucceeded, installEnv, readCommandLog, runInstall } from '../helpers/install.ts';
import { writeNxRoot } from '../helpers/nx.ts';
import { fakeTools } from '../helpers/tools.ts';

test('nx-clean-architecture creates an Nx workspace when the current directory is not Nx', () => {
  const root = tempDir('openspec-install-create-');
  const { bin, log } = fakeTools();
  const result = runInstall(
    root,
    installEnv(bin, {
      OPENSPEC_SCHEMA: 'nx-clean-architecture',
      OPENSPEC_NX_NAME: 'created-workspace',
    })
  );
  assertInstallSucceeded(result);
  assert.doesNotMatch(result.stdout, /Schema commands are experimental/);
  assert.doesNotMatch(`${result.stdout}\n${result.stderr}`, /Continuing in Nx workspace/);
  assert.doesNotMatch(result.stdout, /^\s*\d+\.\d+\.\d+\s*$/m);
  assert.doesNotMatch(result.stdout, /OpenSpec Setup Complete/);

  const created = join(root, 'created-workspace');
  assert.equal(existsSync(join(created, 'nx.json')), true);
  assert.equal(existsSync(join(created, 'openspec/schemas/nx-clean-architecture/schema.yaml')), true);
  const createdConfig = readFileSync(join(created, 'openspec/config.yaml'), 'utf8');
  assert.match(createdConfig, /^schema: nx-clean-architecture$/m);
  assert.match(createdConfig, /^context: \|$/m);
  assert.match(createdConfig, /Angular 22 applications/);
  assert.match(createdConfig, /NestJS 12 microservices/);
  assert.match(createdConfig, /Do not ask which/);
  assert.match(createdConfig, /packages\/frontend\/design-system/);
  assert.match(createdConfig, /frontend-design/);
  assert.match(createdConfig, /frontend-engineer/);
  assert.match(createdConfig, /backend-engineer/);
  assert.match(createdConfig, /workspace-engineer/);
  assert.match(createdConfig, /art-director/);
  assert.match(createdConfig, /Zensical/);
  assert.match(createdConfig, /docs\//);
  assert.match(createdConfig, /^rules:$/m);
  assert.match(createdConfig, /Purpose of 50 or more characters/);
  assert.match(createdConfig, /^operations:$/m);
  assert.match(createdConfig, /Review verification\.md before archiving/);
  assert.match(createdConfig, /^lifecycle:$/m);
  assert.match(createdConfig, /review-verification/);
  assert.equal(existsSync(join(created, '.agents/skills/design-system/SKILL.md')), true);
  assert.equal(existsSync(join(created, '.agents/skills/frontend-design/SKILL.md')), true);
  for (const name of ['frontend-engineer', 'backend-engineer', 'workspace-engineer', 'art-director']) {
    assert.equal(existsSync(join(created, `.agents/skills/${name}/SKILL.md`)), true);
  }
  assert.equal(existsSync(join(created, 'tools/nx-clean-architecture')), false);
  assert.equal(existsSync(join(root, 'openspec/schemas/nx-clean-architecture/schema.yaml')), false);
  assert.match(
    readCommandLog(log),
    /pnpx create-nx-workspace@latest created-workspace --preset=apps --pm=pnpm --nxCloud=skip --analytics=false --interactive=false/
  );
});

test('creates and enters a new Nx workspace even when sibling Nx workspaces already exist', () => {
  const root = tempDir('openspec-install-siblings-');
  mkdirSync(join(root, 'existing-nx'));
  writeNxRoot(join(root, 'existing-nx'));
  mkdirSync(join(root, 'another-nx'));
  writeNxRoot(join(root, 'another-nx'));
  const { bin, log } = fakeTools();
  const result = runInstall(
    root,
    installEnv(bin, {
      OPENSPEC_SCHEMA: 'nx-clean-architecture',
      OPENSPEC_NX_NAME: 'created-workspace',
    })
  );
  assertInstallSucceeded(result);

  const created = join(root, 'created-workspace');
  assert.equal(existsSync(join(created, 'openspec/schemas/nx-clean-architecture/schema.yaml')), true);
  assert.equal(existsSync(join(root, 'existing-nx/openspec')), false);
  assert.equal(existsSync(join(root, 'another-nx/openspec')), false);
  assert.match(
    readCommandLog(log),
    /pnpx create-nx-workspace@latest created-workspace --preset=apps --pm=pnpm --nxCloud=skip --analytics=false --interactive=false/
  );
});

test('non-interactive nx create fails without OPENSPEC_NX_NAME', () => {
  const root = tempDir('openspec-install-noname-');
  const { bin, log } = fakeTools();
  const result = runInstall(root, installEnv(bin, { OPENSPEC_SCHEMA: 'nx-clean-architecture' }));
  assert.notEqual(result.status, 0);
  assert.match(`${result.stderr}\n${result.stdout}`, /OPENSPEC_NX_NAME/);
  assert.doesNotMatch(readCommandLog(log), /create-nx-workspace/);
});
