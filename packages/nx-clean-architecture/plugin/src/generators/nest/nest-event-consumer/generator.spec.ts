import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestCommandGenerator from '../nest-command/generator.ts';
import nestEventConsumerGenerator from './generator.ts';
import { seedNestDomain } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-event-consumer requires the use case', async () => {
  const tree = createWorkspace();
  await seedNestDomain(tree);
  await assert.rejects(
    () =>
      nestEventConsumerGenerator(tree, {
        name: 'customer-created',
        module: 'customers',
        service: 'customers',
        useCase: 'sync-customer',
      }),
    /sync-customer|nest-command/
  );
});

test('nest-event-consumer invokes the existing use case', async () => {
  const tree = createWorkspace();
  await seedNestDomain(tree);
  await nestCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  await nestEventConsumerGenerator(tree, {
    name: 'customer-created',
    module: 'customers',
    service: 'customers',
    useCase: 'create-customer',
  });
  const source = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/infrastructure/events/customer-created.consumer.ts'
  );
  assert.match(source, /CreateCustomerCommand/);
  assert.match(source, /Unsupported customer-created version/);
  assert.match(source, /@Injectable\(\)/);
  assert.match(
    readTreeFile(
      tree,
      'microservices/customers/src/modules/customers/infrastructure/events/customer-created.consumer.spec.ts'
    ),
    /dispatches supported events to the use case/
  );
  const moduleSource = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/customers.module.ts'
  );
  assert.match(moduleSource, /CustomerCreatedConsumer/);
  assert.match(moduleSource, /providers: \[[\s\S]*CustomerCreatedConsumer/);
  assert.match(moduleSource, /from '\.\/infrastructure\/events\/customer-created\.consumer'/);
});
