import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestErrorsGenerator from '../nest-errors/generator.ts';
import nestCommandGenerator from './generator.ts';
import { seedNestDomain, seedNestModule } from '../../../../tests/helpers/nest.ts';
import { seedResult } from '../../../../tests/helpers/result.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-command saves the entity and registers the provider', async () => {
  const tree = createWorkspace();
  await seedNestDomain(tree);
  await nestCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  const commandPath = 'microservices/customers/src/modules/customers/application/create-customer/create-customer.cmd.ts';
  const command = readTreeFile(tree, commandPath);
  assert.match(command, /readonly id: string/);
  assert.match(command, /type CreateCustomerOutput = Customer/);
  assert.match(command, /Customer\.create\(input\.id\)/);
  assert.match(command, /return this\.customers\.save\(entity\)/);
  const spec = readTreeFile(tree, commandPath.replace(/\.ts$/, '.spec.ts'));
  assert.match(spec, /creates and saves the input entity and returns the repository result/);
  assert.match(spec, /returns repository errors/);
  assert.match(
    readTreeFile(tree, 'microservices/customers/src/modules/customers/customers.module.ts'),
    /useFactory: \(customers: CustomerRepository\)/
  );
});

test('nest-command throws when the repository is missing', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  seedResult(tree);
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await assert.rejects(
    () =>
      nestCommandGenerator(tree, {
        name: 'create-customer',
        module: 'customers',
        service: 'customers',
        repository: 'customer',
      }),
    /customer.repository.ts/
  );
});
