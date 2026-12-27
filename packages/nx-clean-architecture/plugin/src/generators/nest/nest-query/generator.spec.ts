import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestQueryGenerator from './generator.ts';
import { seedNestDomain } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-query finds by id and writes its spec', async () => {
  const tree = createWorkspace();
  await seedNestDomain(tree);
  await nestQueryGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  const queryPath = 'microservices/customers/src/modules/customers/application/get-customer-by-id/get-customer-by-id.qry.ts';
  const query = readTreeFile(tree, queryPath);
  assert.match(query, /readonly id: string/);
  assert.match(query, /type GetCustomerByIdOutput = Customer/);
  assert.match(query, /return this\.customers\.findById\(input\.id\)/);
  const spec = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/application/get-customer-by-id/get-customer-by-id.qry.spec.ts'
  );
  assert.match(spec, /finds by id and returns the repository result/);
  assert.match(spec, /returns repository errors/);
});
