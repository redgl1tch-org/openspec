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
  const project = JSON.parse(readTreeFile(tree, 'apps/portal/project.json') || '{}');
  assert.deepEqual(project.targets.build.configurations.production.fileReplacements, [
    {
      replace: 'apps/portal/src/environments/environment.ts',
      with: 'apps/portal/src/environments/environment.prod.ts',
    },
  ]);
});

test('angular-environment preserves existing production configuration and file replacements', async () => {
  const tree = createWorkspace();
  tree.write(
    'apps/portal/project.json',
    JSON.stringify({
      name: 'portal',
      root: 'apps/portal',
      targets: {
        build: {
          options: { outputPath: 'dist/apps/portal' },
          configurations: {
            production: {
              optimization: true,
              fileReplacements: [{ replace: 'apps/portal/src/other.ts', with: 'apps/portal/src/other.prod.ts' }],
            },
          },
        },
      },
    })
  );

  await angularEnvironmentGenerator(tree, { app: 'portal' });

  const project = JSON.parse(readTreeFile(tree, 'apps/portal/project.json') || '{}');
  assert.equal(project.targets.build.options.outputPath, 'dist/apps/portal');
  assert.equal(project.targets.build.configurations.production.optimization, true);
  assert.deepEqual(project.targets.build.configurations.production.fileReplacements, [
    { replace: 'apps/portal/src/other.ts', with: 'apps/portal/src/other.prod.ts' },
    {
      replace: 'apps/portal/src/environments/environment.ts',
      with: 'apps/portal/src/environments/environment.prod.ts',
    },
  ]);

  await angularEnvironmentGenerator(tree, { app: 'portal' });
  const repeated = JSON.parse(readTreeFile(tree, 'apps/portal/project.json') || '{}');
  assert.equal(repeated.targets.build.configurations.production.fileReplacements.length, 2);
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
