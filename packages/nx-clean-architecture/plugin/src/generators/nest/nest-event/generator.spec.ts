import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestEventGenerator from './generator.ts';
import { seedNestService } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-event writes a versioned payload without a module', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  await nestEventGenerator(tree, { name: 'customer-created', service: 'customers' });
  const source = readTreeFile(tree, 'microservices/customers/src/core/events/customer-created.event.ts');
  assert.match(source, /version: 1/);
  assert.match(source, /customer-created/);
});
