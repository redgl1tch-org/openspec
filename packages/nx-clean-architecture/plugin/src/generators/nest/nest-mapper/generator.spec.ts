import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestEntityGenerator from '../nest-entity/generator.ts';
import nestOrmEntityGenerator from '../nest-orm-entity/generator.ts';
import nestMapperGenerator from './generator.ts';
import { seedNestModule } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-mapper requires domain and ORM entities', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await assert.rejects(
    () => nestMapperGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' }),
    /orm-entity/
  );
  await nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestMapperGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  const mapper = readTreeFile(tree, 'microservices/customers/src/modules/customers/infrastructure/persistence/customer.mapper.ts');
  assert.match(mapper, /Customer\.create\(entity\.id\)/);
  assert.match(mapper, /ormEntity\.id = entity\.id/);
  const mapperSpec = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/infrastructure/persistence/customer.mapper.spec.ts'
  );
  assert.match(mapperSpec, /maps ORM records to domain entities/);
  assert.match(mapperSpec, /maps domain entities to ORM records/);
});
