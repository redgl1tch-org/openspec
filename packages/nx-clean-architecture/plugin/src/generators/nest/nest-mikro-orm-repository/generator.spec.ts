import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestMapperGenerator from '../nest-mapper/generator.ts';
import nestOrmEntityGenerator from '../nest-orm-entity/generator.ts';
import nestMikroOrmRepositoryGenerator from './generator.ts';
import { seedNestDomain } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-mikro-orm-repository extends the abstract repository and binds the provider', async () => {
  const tree = createWorkspace();
  await seedNestDomain(tree);
  await nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestMapperGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestMikroOrmRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  const source = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/infrastructure/persistence/customer.mikro-orm-repository.ts'
  );
  assert.match(source, /export class CustomerMikroOrmRepository extends CustomerRepository/);
  assert.match(source, /this\.em\.findOne\(CustomerOrmEntity, \{ id \}\)/);
  assert.match(source, /code: 'not-found'/);
  assert.match(source, /this\.em\.persist\(toPersistence\(entity\)\)\.flush\(\)/);
  assert.match(source, /code: 'unexpected'/);
  const repositorySpec = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/infrastructure/persistence/customer.mikro-orm-repository.spec.ts'
  );
  assert.match(repositorySpec, /returns not-found when no record exists/);
  assert.match(repositorySpec, /returns unexpected when insertion fails/);
  const moduleFile = readTreeFile(tree, 'microservices/customers/src/modules/customers/customers.module.ts');
  assert.match(moduleFile, /useClass: CustomerMikroOrmRepository/);
  assert.match(moduleFile, /MikroOrmModule.forFeature/);
});
