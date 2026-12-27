import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularModelGenerator from './generator.ts';
import { seedAngularModule } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-model writes an immutable Customer model', async () => {
  const tree = createWorkspace();
  await seedAngularModule(tree);
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  assert.match(
    readTreeFile(tree, 'apps/portal/src/app/modules/customers/domain/customer.model.ts'),
    /readonly id: string/
  );
});
