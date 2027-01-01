import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestEventPublisherGenerator from './generator.ts';
import { seedNestModule } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-event-publisher writes a publish placeholder and registers the provider', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  await nestEventPublisherGenerator(tree, { name: 'customer-created', module: 'customers', service: 'customers' });
  const source = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/infrastructure/events/customer-created.publisher.ts'
  );
  assert.match(source, /CustomerCreatedPublisher.publish is not implemented/);
  assert.match(source, /@Injectable\(\)/);
  const moduleSource = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/customers.module.ts'
  );
  assert.match(moduleSource, /CustomerCreatedPublisher/);
  assert.match(moduleSource, /providers: \[CustomerCreatedPublisher\]/);
  assert.match(moduleSource, /from '\.\/infrastructure\/events\/customer-created\.publisher'/);
});
