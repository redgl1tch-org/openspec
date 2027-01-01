import assert from 'node:assert/strict';
import { test } from 'vitest';
import { assertNestModuleExists, assertServiceExists, appModulePath } from './backend.ts';
import { createWorkspace } from '../../../../tests/helpers/workspace.ts';

test('assertServiceExists throws when the Nest service is missing', () => {
  const tree = createWorkspace();
  assert.throws(() => assertServiceExists(tree, 'customers'), /nest-microservice/);
});

test('assertNestModuleExists throws when <module>.module.ts is missing', () => {
  const tree = createWorkspace();
  tree.write('microservices/customers/project.json', '{ "name": "customers", "root": "microservices/customers" }\n');
  assert.throws(() => assertNestModuleExists(tree, 'customers', 'customers'), /nest-module/);
});

test('appModulePath prefers src/app/app.module.ts when that nested file exists', () => {
  const tree = createWorkspace();
  tree.write('microservices/customers/src/app/app.module.ts', 'export class AppModule {}\n');
  tree.write('microservices/customers/src/app.module.ts', 'export class AppModule {}\n');
  assert.equal(appModulePath(tree, 'customers'), 'microservices/customers/src/app/app.module.ts');
});
