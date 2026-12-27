import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularEnvironmentGenerator from './generator.ts';
import { seedAngularApp } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-environment writes development and production environment files', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);

  await angularEnvironmentGenerator(tree, { app: 'portal', apiUrl: 'http://localhost:4000' });

  assert.equal(tree.exists('apps/portal/src/environments/environment.ts'), true);
  assert.equal(tree.exists('apps/portal/src/environments/environment.prod.ts'), true);
  assert.match(readTreeFile(tree, 'apps/portal/src/environments/environment.ts'), /localhost:4000/);
  assert.match(readTreeFile(tree, 'apps/portal/src/environments/environment.prod.ts'), /production: true/);
});

test('angular-environment preserves existing environment files', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  tree.write(
    'apps/portal/src/environments/environment.ts',
    'export const environment = { production: false, apiUrl: "custom" };\n'
  );

  await angularEnvironmentGenerator(tree, { app: 'portal' });

  assert.match(readTreeFile(tree, 'apps/portal/src/environments/environment.ts'), /custom/);
  assert.equal(tree.exists('apps/portal/src/environments/environment.prod.ts'), true);
});
