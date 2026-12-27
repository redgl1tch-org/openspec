import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestEntityGenerator from './generator.ts';
import { seedNestModule } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-entity writes a Customer class and exports it', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  assert.match(readTreeFile(tree, 'microservices/customers/src/modules/customers/domain/customer.ts'), /return new Customer\(id\)/);
  const spec = readTreeFile(tree, 'microservices/customers/src/modules/customers/domain/customer.spec.ts');
  assert.match(spec, /import \{ describe, expect, it \} from 'vitest'/);
  assert.match(spec, /describe\('Customer'/);
  assert.match(spec, /Customer\.create\('entity-1'\)/);
  assert.match(spec, /toBe\('entity-1'\)/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/modules/customers/index.ts'), /Customer/);
});
