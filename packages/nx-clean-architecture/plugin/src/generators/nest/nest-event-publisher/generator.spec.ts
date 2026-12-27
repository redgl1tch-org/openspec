import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestEventPublisherGenerator from './generator.ts';
import { seedNestModule } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-event-publisher writes a publish placeholder', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  await nestEventPublisherGenerator(tree, { name: 'customer-created', module: 'customers', service: 'customers' });
  assert.match(
    readTreeFile(
      tree,
      'microservices/customers/src/modules/customers/infrastructure/events/customer-created.publisher.ts'
    ),
    /CustomerCreatedPublisher.publish is not implemented/
  );
});
