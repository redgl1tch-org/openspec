import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularQueryGenerator from './generator.ts';
import angularErrorsGenerator from '../angular-errors/generator.ts';
import { seedAngularDomain, seedAngularModule } from '../../../../tests/helpers/angular.ts';
import { seedResult } from '../../../../tests/helpers/result.ts';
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

test('angular-query uses camelCase identifiers for dashed repository names', async () => {
  const tree = createWorkspace();
  seedResult(tree);
  await seedAngularModule(tree);
  await angularErrorsGenerator(tree, { module: 'customers', app: 'portal' });
  tree.write(
    'apps/portal/src/app/modules/customers/domain/order-item.repository.ts',
    'export abstract class OrderItemRepository {}\n'
  );
  await angularQueryGenerator(tree, {
    name: 'get-order-item',
    module: 'customers',
    app: 'portal',
    repository: 'order-item',
  });
  const source = readTreeFile(
    tree,
    'apps/portal/src/app/modules/customers/application/get-order-item/get-order-item.qry.ts'
  );
  assert.match(source, /private readonly orderItems: OrderItemRepository/);
  assert.doesNotMatch(source, /private readonly order-item/);
});
