import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularMapperGenerator from '../angular-mapper/generator.ts';
import angularHttpRepositoryGenerator from './generator.ts';
import { seedAngularDomain, seedApiClient } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-http-repository requires mapper and client', async () => {
  const tree = createWorkspace();
  await seedAngularDomain(tree);
  await assert.rejects(
    () =>
      angularHttpRepositoryGenerator(tree, {
        name: 'customer',
        module: 'customers',
        app: 'portal',
        client: 'customers',
      }),
    /mapper|api-client/
  );
});

test('angular-http-repository extends the abstract repository and binds the provider', async () => {
  const tree = createWorkspace();
  await seedAngularDomain(tree);
  await angularMapperGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  seedApiClient(tree);
  await angularHttpRepositoryGenerator(tree, {
    name: 'customer',
    module: 'customers',
    app: 'portal',
    client: 'customers',
  });
  const source = readTreeFile(
    tree,
    'apps/portal/src/app/modules/customers/infrastructure/http/customer.http-repository.ts'
  );
  assert.match(source, /export class CustomerHttpRepository extends CustomerRepository/);
  assert.match(source, /customers-api-client/);
  assert.match(source, /this\.api\.findById\(id\)/);
  assert.match(source, /code: 'not-found'/);
  const repositorySpec = readTreeFile(
    tree,
    'apps/portal/src/app/modules/customers/infrastructure/http/customer.http-repository.spec.ts'
  );
  assert.match(repositorySpec, /returns not-found for a 404 response/);
  assert.match(repositorySpec, /returns unexpected when loading fails/);
  assert.match(
    readTreeFile(tree, 'apps/portal/src/app/modules/customers/provide-customers.ts'),
    /useClass: CustomerHttpRepository/
  );
});
