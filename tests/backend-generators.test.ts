import assert from 'node:assert/strict';
import test from 'node:test';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { assertNestModuleExists, assertServiceExists, appModulePath } from '../plugins/nx-clean-architecture/src/lib/backend.ts';

test('assertServiceExists throws when the Nest service is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  assert.throws(() => assertServiceExists(tree, 'customers'), /nest-service/);
});

test('assertNestModuleExists throws when <module>.module.ts is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('microservices/customers/project.json', '{ "name": "customers", "root": "microservices/customers" }\n');
  assert.throws(() => assertNestModuleExists(tree, 'customers', 'customers'), /nest-module/);
});

test('appModulePath prefers src/app/app.module.ts when that nested file exists', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('microservices/customers/src/app/app.module.ts', 'export class AppModule {}\n');
  tree.write('microservices/customers/src/app.module.ts', 'export class AppModule {}\n');
  assert.equal(appModulePath(tree, 'customers'), 'microservices/customers/src/app/app.module.ts');
});

import nestModuleGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-module/generator.ts';

function seedService(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  tree.write('microservices/customers/project.json', '{ "name": "customers", "root": "microservices/customers" }\n');
  tree.write(
    'microservices/customers/src/app.module.ts',
    `import { Module } from '@nestjs/common';

@Module({
  imports: [],
})
export class AppModule {}
`
  );
}

test('nest-module writes module shell and registers app.module', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '',
    /controllers: \[\]/
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/index.ts', 'utf8') ?? '',
    /CustomersModule/
  );
  assert.match(tree.read('microservices/customers/src/app.module.ts', 'utf8') ?? '', /CustomersModule/);
});

test('nest-module throws when the module already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  tree.write('microservices/customers/src/modules/customers/customers.module.ts', 'export class CustomersModule {}\n');
  await assert.rejects(() => nestModuleGenerator(tree, { name: 'customers', service: 'customers' }), /already exists/);
});

import nestEntityGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-entity/generator.ts';
import nestValueObjectGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-value-object/generator.ts';
import nestErrorsGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-errors/generator.ts';
import nestRepositoryGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-repository/generator.ts';

function seedResult(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  tree.write('packages/shared/arch/package.json', '{ "name": "@smoke/arch" }\n');
  tree.write(
    'packages/shared/arch/src/index.ts',
    'export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n'
  );
}

async function seedModule(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  seedService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
}

test('nest-entity writes a Customer class and exports it', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  assert.match(tree.read('microservices/customers/src/modules/customers/domain/customer.ts', 'utf8') ?? '', /Customer.create is not implemented/);
  assert.match(tree.read('microservices/customers/src/modules/customers/index.ts', 'utf8') ?? '', /Customer/);
});

test('nest-value-object writes create placeholder', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestValueObjectGenerator(tree, { name: 'customer-name', module: 'customers', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/domain/customer-name.vo.ts', 'utf8') ?? '',
    /CustomerName.create is not implemented/
  );
});

test('nest-errors writes errors and HTTP failure mapper', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  assert.match(tree.read('microservices/customers/src/modules/customers/domain/customers.errors.ts', 'utf8') ?? '', /CustomersError/);
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/http/customers.failure.ts', 'utf8') ?? '',
    /mapCustomersFailure is not implemented/
  );
});

test('nest-repository requires entity, errors and Result', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await assert.rejects(
    () => nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' }),
    /customer.ts|errors|Result/
  );
});

test('nest-repository writes findById and save', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  seedResult(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  const source = tree.read('microservices/customers/src/modules/customers/domain/customer.repository.ts', 'utf8') ?? '';
  assert.match(source, /abstract findById/);
  assert.match(source, /abstract save/);
  assert.match(source, /@smoke\/arch/);
});

import nestCommandGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-command/generator.ts';
import nestQueryGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-query/generator.ts';

async function seedDomain(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  await seedModule(tree);
  seedResult(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
}

test('nest-command writes exec boilerplate and registers the provider', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/application/create-customer/create-customer.cmd.ts', 'utf8') ?? '',
    /CreateCustomerCommand.exec is not implemented/
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '',
    /useFactory: \(customers: CustomerRepository\)/
  );
});

test('nest-command throws when the repository is missing', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  seedResult(tree);
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await assert.rejects(
    () =>
      nestCommandGenerator(tree, {
        name: 'create-customer',
        module: 'customers',
        service: 'customers',
        repository: 'customer',
      }),
    /customer.repository.ts/
  );
});

test('nest-query writes a qry file', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestQueryGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/application/get-customer-by-id/get-customer-by-id.qry.ts', 'utf8') ?? '',
    /GetCustomerByIdQuery/
  );
});

import nestControllerGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-controller/generator.ts';

test('nest-controller requires the use case and failure mapper', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await assert.rejects(
    () =>
      nestControllerGenerator(tree, {
        name: 'create-customer',
        module: 'customers',
        service: 'customers',
        useCase: 'create-customer',
      }),
    /create-customer|failure/
  );
});

test('nest-controller writes ApiTags, DTOs and registers the controller', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  await nestControllerGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    useCase: 'create-customer',
  });
  const controller =
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/http/create-customer/create-customer.controller.ts',
      'utf8'
    ) ?? '';
  assert.match(controller, /@ApiTags\('customers'\)/);
  assert.match(controller, /mapCustomersFailure/);
  assert.match(
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/http/create-customer/create-customer.dto.ts',
      'utf8'
    ) ?? '',
    /CreateCustomerRequestDto/
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '',
    /CreateCustomerController/
  );
});

import nestOrmEntityGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-orm-entity/generator.ts';
import nestMapperGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-mapper/generator.ts';
import nestMikroOrmRepositoryGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-mikro-orm-repository/generator.ts';

test('nest-orm-entity requires the domain entity and uses legacy decorators', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await assert.rejects(
    () => nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' }),
    /customer.ts|nest-entity/
  );
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/persistence/customer.orm-entity.ts', 'utf8') ?? '',
    /@mikro-orm\/decorators\/legacy/
  );
});

test('nest-mapper requires domain and ORM entities', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await assert.rejects(
    () => nestMapperGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' }),
    /orm-entity/
  );
});

test('nest-mikro-orm-repository extends the abstract repository and binds the provider', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestMapperGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestMikroOrmRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  const source =
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/persistence/customer.mikro-orm-repository.ts',
      'utf8'
    ) ?? '';
  assert.match(source, /export class CustomerMikroOrmRepository extends CustomerRepository/);
  assert.match(source, /CustomerMikroOrmRepository.findById is not implemented/);
  const moduleFile = tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '';
  assert.match(moduleFile, /useClass: CustomerMikroOrmRepository/);
  assert.match(moduleFile, /MikroOrmModule.forFeature/);
});

import nestEventGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-event/generator.ts';
import nestEventPublisherGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-event-publisher/generator.ts';
import nestEventConsumerGenerator from '../plugins/nx-clean-architecture/src/generators/nest/nest-event-consumer/generator.ts';

test('nest-event writes a versioned payload without a module', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestEventGenerator(tree, { name: 'customer-created', service: 'customers' });
  const source = tree.read('microservices/customers/src/core/events/customer-created.event.ts', 'utf8') ?? '';
  assert.match(source, /version: 1/);
  assert.match(source, /customer-created/);
});

test('nest-event-publisher writes a publish placeholder', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestEventPublisherGenerator(tree, { name: 'customer-created', module: 'customers', service: 'customers' });
  assert.match(
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/events/customer-created.publisher.ts',
      'utf8'
    ) ?? '',
    /CustomerCreatedPublisher.publish is not implemented/
  );
});

test('nest-event-consumer requires the use case', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await assert.rejects(
    () =>
      nestEventConsumerGenerator(tree, {
        name: 'customer-created',
        module: 'customers',
        service: 'customers',
        useCase: 'sync-customer',
      }),
    /sync-customer|nest-command/
  );
});

test('nest-event-consumer invokes the existing use case', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  await nestEventConsumerGenerator(tree, {
    name: 'customer-created',
    module: 'customers',
    service: 'customers',
    useCase: 'create-customer',
  });
  assert.match(
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/events/customer-created.consumer.ts',
      'utf8'
    ) ?? '',
    /CreateCustomerCommand/
  );
});






