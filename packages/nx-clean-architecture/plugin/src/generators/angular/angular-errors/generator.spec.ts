import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularErrorsGenerator from './generator.ts';
import { seedAngularModule } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-errors writes CustomersError and exports it from index', async () => {
  const tree = createWorkspace();
  await seedAngularModule(tree);
  await angularErrorsGenerator(tree, { module: 'customers', app: 'portal' });
  const errors = readTreeFile(tree, 'apps/portal/src/app/modules/customers/domain/customers.errors.ts');
  assert.match(errors, /export type CustomersError/);
  assert.match(errors, /code: 'not-found'/);
  assert.match(readTreeFile(tree, 'apps/portal/src/app/modules/customers/index.ts'), /CustomersError/);
});
