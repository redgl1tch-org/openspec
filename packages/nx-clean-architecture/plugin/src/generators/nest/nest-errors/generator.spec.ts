import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestErrorsGenerator from './generator.ts';
import { seedNestModule } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-errors writes errors and HTTP failure mapper', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  const errors = readTreeFile(tree, 'microservices/customers/src/modules/customers/domain/customers.errors.ts');
  assert.match(errors, /CustomersError/);
  assert.match(errors, /code: 'not-found'/);
  assert.match(
    readTreeFile(tree, 'microservices/customers/src/modules/customers/infrastructure/http/customers.failure.ts'),
    /InternalServerErrorException/
  );
  assert.match(
    readTreeFile(tree, 'microservices/customers/src/modules/customers/infrastructure/http/customers.failure.ts'),
    /NotFoundException/
  );
  assert.match(
    readTreeFile(tree, 'microservices/customers/src/modules/customers/infrastructure/http/customers.failure.spec.ts'),
    /maps not-found to NotFoundException/
  );
});
