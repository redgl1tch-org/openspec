import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestFeatureGenerator from './generator.ts';
import { seedNestDomain, seedNestService } from '../../../../tests/helpers/nest.ts';
import { seedResult } from '../../../../tests/helpers/result.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-feature creates a module and one domain/use-case vertical slice', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  seedResult(tree);

  await nestFeatureGenerator(tree, {
    service: 'customers',
    module: 'customers',
    entity: 'customer',
    useCase: 'create-customer',
    kind: 'command',
  });

  assert.equal(tree.exists('microservices/customers/src/modules/customers/customers.module.ts'), true);
  assert.equal(tree.exists('microservices/customers/src/modules/customers/domain/customer.ts'), true);
  assert.equal(tree.exists('microservices/customers/src/modules/customers/domain/customer.repository.ts'), true);
  assert.equal(
    tree.exists('microservices/customers/src/modules/customers/application/create-customer/create-customer.cmd.ts'),
    true
  );
  assert.equal(
    tree.exists('microservices/customers/src/modules/customers/application/create-customer/create-customer.cmd.spec.ts'),
    true
  );
  assert.match(readTreeFile(tree, 'microservices/customers/src/modules/customers/customers.module.ts'), /CreateCustomerCommand/);
});

test('nest-feature adds a new slice to an existing module', async () => {
  const tree = createWorkspace();
  await seedNestDomain(tree);

  await nestFeatureGenerator(tree, {
    service: 'customers',
    module: 'customers',
    entity: 'order',
    useCase: 'create-order',
    kind: 'command',
  });

  assert.equal(tree.exists('microservices/customers/src/modules/customers/domain/customers.errors.ts'), true);
  assert.equal(tree.exists('microservices/customers/src/modules/customers/domain/order.repository.ts'), true);
  assert.match(readTreeFile(tree, 'microservices/customers/src/modules/customers/customers.module.ts'), /CreateOrderCommand/);
});

test('nest-feature optionally adds MikroORM persistence and an HTTP controller', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  seedResult(tree);
  tree.write('microservices/customers/src/core/persistence/mikro-orm.module.ts', 'export class PersistenceModule {}\n');

  await nestFeatureGenerator(tree, {
    service: 'customers',
    module: 'customers',
    entity: 'customer',
    useCase: 'create-customer',
    kind: 'command',
    persistence: true,
    controller: true,
  });

  const root = 'microservices/customers/src/modules/customers';
  assert.equal(tree.exists(`${root}/infrastructure/persistence/customer.orm-entity.ts`), true);
  assert.equal(tree.exists(`${root}/infrastructure/persistence/customer.mapper.ts`), true);
  assert.equal(tree.exists(`${root}/infrastructure/persistence/customer.mapper.spec.ts`), true);
  assert.equal(tree.exists(`${root}/infrastructure/persistence/customer.mikro-orm-repository.ts`), true);
  assert.equal(tree.exists(`${root}/infrastructure/persistence/customer.mikro-orm-repository.spec.ts`), true);
  assert.equal(tree.exists(`${root}/infrastructure/http/create-customer/create-customer.controller.ts`), true);
  const moduleFile = readTreeFile(tree, `${root}/customers.module.ts`);
  assert.match(moduleFile, /MikroOrmModule\.forFeature/);
  assert.match(moduleFile, /CreateCustomerController/);
});

test('nest-feature validates collisions before creating the module', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  seedResult(tree);
  tree.write('microservices/customers/src/modules/customers/domain/customer.ts', 'export class Customer {}\n');

  await assert.rejects(
    () =>
      nestFeatureGenerator(tree, {
        service: 'customers',
        module: 'customers',
        entity: 'customer',
        useCase: 'create-customer',
        kind: 'command',
      }),
    /entity already exists/
  );
  assert.equal(tree.exists('microservices/customers/src/modules/customers/customers.module.ts'), false);
  assert.doesNotMatch(readTreeFile(tree, 'microservices/customers/src/app/app.module.ts'), /CustomersModule/);
});

test('nest-feature rejects an orphaned entity spec before creating the module', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  seedResult(tree);
  tree.write('microservices/customers/src/modules/customers/domain/customer.spec.ts', 'describe("orphan", () => {});\n');

  await assert.rejects(
    () =>
      nestFeatureGenerator(tree, {
        service: 'customers',
        module: 'customers',
        entity: 'customer',
        useCase: 'create-customer',
        kind: 'command',
      }),
    /already exists/
  );

  assert.equal(tree.exists('microservices/customers/src/modules/customers/customers.module.ts'), false);
  assert.equal(tree.exists('microservices/customers/src/modules/customers/domain/customer.ts'), false);
});

test('nest-feature rejects missing MikroORM setup before creating the module', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  seedResult(tree);

  await assert.rejects(
    () =>
      nestFeatureGenerator(tree, {
        service: 'customers',
        module: 'customers',
        entity: 'customer',
        useCase: 'create-customer',
        kind: 'command',
        persistence: true,
      }),
    /MikroORM is not configured/
  );
  assert.equal(tree.exists('microservices/customers/src/modules/customers/customers.module.ts'), false);
  assert.doesNotMatch(readTreeFile(tree, 'microservices/customers/src/app/app.module.ts'), /CustomersModule/);
});
