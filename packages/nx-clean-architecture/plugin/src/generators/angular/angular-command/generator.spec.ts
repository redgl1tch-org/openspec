import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularCommandGenerator from './generator.ts';
import { seedAngularDomain, seedAngularModule } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-command writes exec boilerplate and registers the provider', async () => {
  const tree = createWorkspace();
  await seedAngularDomain(tree);
  await angularCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  const source = readTreeFile(
    tree,
    'apps/portal/src/app/modules/customers/application/create-customer/create-customer.cmd.ts'
  );
  assert.match(source, /export class CreateCustomerCommand/);
  assert.match(source, /async exec\(/);
  assert.match(source, /CreateCustomerCommand.exec is not implemented/);
  assert.match(readTreeFile(tree, 'apps/portal/src/app/modules/customers/provide-customers.ts'), /CreateCustomerCommand/);
  assert.doesNotMatch(readTreeFile(tree, 'apps/portal/src/app/modules/customers/index.ts'), /CreateCustomerCommand/);
});

test('angular-command throws when the repository is missing', async () => {
  const tree = createWorkspace();
  await seedAngularModule(tree);
  await assert.rejects(
    () =>
      angularCommandGenerator(tree, {
        name: 'create-customer',
        module: 'customers',
        app: 'portal',
        repository: 'customer',
      }),
    /angular-repository|repository/
  );
});
