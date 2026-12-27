import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularModuleGenerator from './generator.ts';
import { seedAngularApp } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-module writes provide and index files', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  assert.match(
    readTreeFile(tree, 'apps/portal/src/app/modules/customers/provide-customers.ts'),
    /makeEnvironmentProviders\(\[\]\)/
  );
  assert.match(readTreeFile(tree, 'apps/portal/src/app/modules/customers/index.ts'), /provideCustomers/);
});

test('angular-module throws when the module already exists', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  tree.write('apps/portal/src/app/modules/customers/provide-customers.ts', 'export function provideCustomers() {}\n');
  await assert.rejects(() => angularModuleGenerator(tree, { name: 'customers', app: 'portal' }), /already exists/);
});
