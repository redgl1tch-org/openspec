import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestValueObjectGenerator from './generator.ts';
import { seedNestModule } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-value-object writes create placeholder', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  await nestValueObjectGenerator(tree, { name: 'customer-name', module: 'customers', service: 'customers' });
  assert.match(
    readTreeFile(tree, 'microservices/customers/src/modules/customers/domain/customer-name.vo.ts'),
    /CustomerName.create is not implemented/
  );
  const spec = readTreeFile(tree, 'microservices/customers/src/modules/customers/domain/customer-name.vo.spec.ts');
  assert.match(spec, /import \{ describe, it \} from 'vitest'/);
  assert.match(spec, /describe\('CustomerName'/);
  assert.match(spec, /it\.todo\('creates a CustomerName'\)/);
});
