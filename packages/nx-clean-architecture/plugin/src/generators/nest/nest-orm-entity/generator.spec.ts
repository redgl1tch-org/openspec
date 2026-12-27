import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestEntityGenerator from '../nest-entity/generator.ts';
import nestOrmEntityGenerator from './generator.ts';
import { seedNestModule } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-orm-entity requires the domain entity and uses legacy decorators', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  await assert.rejects(
    () => nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' }),
    /customer.ts|nest-entity/
  );
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  const ormEntity = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/infrastructure/persistence/customer.orm-entity.ts'
  );
  assert.match(ormEntity, /@mikro-orm\/decorators\/legacy/);
  assert.match(ormEntity, /id!: string/);
  assert.doesNotMatch(ormEntity, /name!: string/);
  assert.match(ormEntity, /@PrimaryKey\(\)/);
});
