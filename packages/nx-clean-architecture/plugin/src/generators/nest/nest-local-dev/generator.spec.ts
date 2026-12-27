import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestLocalDevGenerator from './generator.ts';
import { seedNestService } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-local-dev writes Docker Compose and environment files', async () => {
  const tree = createWorkspace();
  seedNestService(tree);

  await nestLocalDevGenerator(tree, { service: 'customers', port: 3001, dbPort: 5433 });

  assert.equal(tree.exists('microservices/customers/docker-compose.yml'), true);
  assert.equal(tree.exists('microservices/customers/.env.example'), true);
  assert.equal(tree.exists('microservices/customers/.env'), true);
  assert.match(readTreeFile(tree, 'microservices/customers/docker-compose.yml'), /5433:5432/);
  assert.match(readTreeFile(tree, 'microservices/customers/.env'), /PORT=3001/);
});

test('nest-local-dev preserves existing files', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  tree.write('microservices/customers/.env', 'CUSTOM=value\n');

  await nestLocalDevGenerator(tree, { service: 'customers' });

  assert.match(readTreeFile(tree, 'microservices/customers/.env'), /CUSTOM=value/);
  assert.equal(tree.exists('microservices/customers/docker-compose.yml'), true);
});
