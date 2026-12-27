import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularQueryGenerator from './generator.ts';
import { seedAngularDomain } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-query writes a qry file', async () => {
  const tree = createWorkspace();
  await seedAngularDomain(tree);
  await angularQueryGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  assert.match(
    readTreeFile(tree, 'apps/portal/src/app/modules/customers/application/get-customer-by-id/get-customer-by-id.qry.ts'),
    /export class GetCustomerByIdQuery/
  );
});
