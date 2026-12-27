import assert from 'node:assert/strict';
import { test } from 'vitest';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { assertNestModuleExists, assertServiceExists, appModulePath } from './shared/backend.ts';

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

import nestModuleGenerator from './nest-module/generator.ts';
import { registerNestModule } from './shared/backend-wiring.ts';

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
  registerNestModule(tree, 'customers', 'customers');
  const appModule = tree.read('microservices/customers/src/app.module.ts', 'utf8') ?? '';
  assert.equal((appModule.match(/CustomersModule/g) ?? []).length, 2);
});

test('nest-module throws when the module already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  tree.write('microservices/customers/src/modules/customers/customers.module.ts', 'export class CustomersModule {}\n');
  await assert.rejects(() => nestModuleGenerator(tree, { name: 'customers', service: 'customers' }), /already exists/);
});

import nestEntityGenerator from './nest-entity/generator.ts';
import nestValueObjectGenerator from './nest-value-object/generator.ts';
import nestErrorsGenerator from './nest-errors/generator.ts';
import nestRepositoryGenerator from './nest-repository/generator.ts';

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
  assert.match(
    tree.read('microservices/customers/src/modules/customers/domain/customer.ts', 'utf8') ?? '',
    /return new Customer\(id\)/
  );
  const spec = tree.read('microservices/customers/src/modules/customers/domain/customer.spec.ts', 'utf8') ?? '';
  assert.match(spec, /import \{ describe, expect, it \} from 'vitest'/);
  assert.match(spec, /describe\('Customer'/);
  assert.match(spec, /Customer\.create\('entity-1'\)/);
  assert.match(spec, /toBe\('entity-1'\)/);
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
  const spec =
    tree.read('microservices/customers/src/modules/customers/domain/customer-name.vo.spec.ts', 'utf8') ?? '';
  assert.match(spec, /import \{ describe, it \} from 'vitest'/);
  assert.match(spec, /describe\('CustomerName'/);
  assert.match(spec, /it\.todo\('creates a CustomerName'\)/);
});

test('nest-errors writes errors and HTTP failure mapper', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  const errors = tree.read('microservices/customers/src/modules/customers/domain/customers.errors.ts', 'utf8') ?? '';
  assert.match(errors, /CustomersError/);
  assert.match(errors, /code: 'not-found'/);
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/http/customers.failure.ts', 'utf8') ?? '',
    /InternalServerErrorException/
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/http/customers.failure.ts', 'utf8') ?? '',
    /NotFoundException/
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

import nestCommandGenerator from './nest-command/generator.ts';
import nestQueryGenerator from './nest-query/generator.ts';

async function seedDomain(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  await seedModule(tree);
  seedResult(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
}

test('nest-command saves the entity and registers the provider', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  const commandPath =
    'microservices/customers/src/modules/customers/application/create-customer/create-customer.cmd.ts';
  const command = tree.read(commandPath, 'utf8') ?? '';
  assert.match(command, /readonly id: string/);
  assert.match(command, /type CreateCustomerOutput = Customer/);
  assert.match(command, /Customer\.create\(input\.id\)/);
  assert.match(command, /return this\.customers\.save\(entity\)/);
  const spec = tree.read(commandPath.replace(/\.ts$/, '.spec.ts'), 'utf8') ?? '';
  assert.match(spec, /creates and saves the input entity and returns the repository result/);
  assert.match(spec, /returns repository errors/);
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

test('nest-query finds by id and writes its spec', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestQueryGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  const queryPath =
    'microservices/customers/src/modules/customers/application/get-customer-by-id/get-customer-by-id.qry.ts';
  const query = tree.read(queryPath, 'utf8') ?? '';
  assert.match(query, /readonly id: string/);
  assert.match(query, /type GetCustomerByIdOutput = Customer/);
  assert.match(query, /return this\.customers\.findById\(input\.id\)/);
  const spec = tree.read(
    'microservices/customers/src/modules/customers/application/get-customer-by-id/get-customer-by-id.qry.spec.ts',
    'utf8'
  ) ?? '';
  assert.match(spec, /finds by id and returns the repository result/);
  assert.match(spec, /returns repository errors/);
});

import nestControllerGenerator from './nest-controller/generator.ts';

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
  assert.match(controller, /@Post\(\)/);
  assert.match(controller, /exec\(\{ id: body\.id \}\)/);
  assert.match(controller, /mapCustomersFailure/);
  const controllerSpec = tree.read(
    'microservices/customers/src/modules/customers/infrastructure/http/create-customer/create-customer.controller.spec.ts',
    'utf8'
  ) ?? '';
  assert.match(controllerSpec, /from 'supertest'/);
  assert.match(controllerSpec, /\.post\('\/customers'\)/);
  assert.match(controllerSpec, /maps use-case errors to HTTP 500/);
  assert.match(
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/http/create-customer/create-customer.dto.ts',
      'utf8'
    ) ?? '',
    /CreateCustomerRequestDto[\s\S]*id!: string/
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '',
    /CreateCustomerController/
  );
});

test('nest-controller generates a GET endpoint for query inputs', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await nestQueryGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  await nestControllerGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    service: 'customers',
    useCase: 'get-customer-by-id',
  });

  const root = 'microservices/customers/src/modules/customers/infrastructure/http/get-customer-by-id';
  const controller = tree.read(`${root}/get-customer-by-id.controller.ts`, 'utf8') ?? '';
  assert.match(controller, /@Get\(':id'\)/);
  assert.match(controller, /exec\(\{ id \}\)/);
  const spec = tree.read(`${root}/get-customer-by-id.controller.spec.ts`, 'utf8') ?? '';
  assert.match(spec, /\.get\(`\/customers\/\$\{id\}`\)/);
  assert.match(spec, /toHaveBeenCalledWith\(\{ id \}\)/);
  assert.match(spec, /maps missing entities to HTTP 404/);
});

import nestOrmEntityGenerator from './nest-orm-entity/generator.ts';
import nestFeatureGenerator from './nest-feature/generator.ts';
import nestMapperGenerator from './nest-mapper/generator.ts';
import nestMikroOrmRepositoryGenerator from './nest-mikro-orm-repository/generator.ts';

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
  const ormEntity =
    tree.read('microservices/customers/src/modules/customers/infrastructure/persistence/customer.orm-entity.ts', 'utf8') ?? '';
  assert.match(ormEntity, /id!: string/);
  assert.doesNotMatch(ormEntity, /name!: string/);
});

test('nest-mapper requires domain and ORM entities', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedModule(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await assert.rejects(
    () => nestMapperGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' }),
    /orm-entity/
  );
  await nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestMapperGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  const mapper =
    tree.read('microservices/customers/src/modules/customers/infrastructure/persistence/customer.mapper.ts', 'utf8') ?? '';
  assert.match(mapper, /Customer\.create\(entity\.id\)/);
  assert.match(mapper, /ormEntity\.id = entity\.id/);
  const mapperSpec =
    tree.read('microservices/customers/src/modules/customers/infrastructure/persistence/customer.mapper.spec.ts', 'utf8') ?? '';
  assert.match(mapperSpec, /maps ORM records to domain entities/);
  assert.match(mapperSpec, /maps domain entities to ORM records/);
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
  assert.match(source, /this\.em\.findOne\(CustomerOrmEntity, \{ id \}\)/);
  assert.match(source, /code: 'not-found'/);
  assert.match(source, /this\.em\.persist\(toPersistence\(entity\)\)\.flush\(\)/);
  assert.match(source, /code: 'unexpected'/);
  const repositorySpec =
    tree.read(
      'microservices/customers/src/modules/customers/infrastructure/persistence/customer.mikro-orm-repository.spec.ts',
      'utf8'
    ) ?? '';
  assert.match(repositorySpec, /returns not-found when no record exists/);
  assert.match(repositorySpec, /returns unexpected when insertion fails/);
  const moduleFile = tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '';
  assert.match(moduleFile, /useClass: CustomerMikroOrmRepository/);
  assert.match(moduleFile, /MikroOrmModule.forFeature/);
});

import nestEventGenerator from './nest-event/generator.ts';
import nestEventPublisherGenerator from './nest-event-publisher/generator.ts';
import nestEventConsumerGenerator from './nest-event-consumer/generator.ts';
import nestLocalDevGenerator from './nest-local-dev/generator.ts';
import nestHealthGenerator from './nest-health/generator.ts';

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

test('nest-feature creates a module and one domain/use-case vertical slice', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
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
    tree.exists(
      'microservices/customers/src/modules/customers/application/create-customer/create-customer.cmd.ts'
    ),
    true
  );
  assert.equal(
    tree.exists(
      'microservices/customers/src/modules/customers/application/create-customer/create-customer.cmd.spec.ts'
    ),
    true
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '',
    /CreateCustomerCommand/
  );
});

test('nest-feature adds a new slice to an existing module', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);

  await nestFeatureGenerator(tree, {
    service: 'customers',
    module: 'customers',
    entity: 'order',
    useCase: 'create-order',
    kind: 'command',
  });

  assert.equal(tree.exists('microservices/customers/src/modules/customers/domain/customers.errors.ts'), true);
  assert.equal(tree.exists('microservices/customers/src/modules/customers/domain/order.repository.ts'), true);
  assert.match(
    tree.read('microservices/customers/src/modules/customers/customers.module.ts', 'utf8') ?? '',
    /CreateOrderCommand/
  );
});

test('nest-feature optionally adds MikroORM persistence and an HTTP controller', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  seedResult(tree);
  tree.write(
    'microservices/customers/src/core/persistence/mikro-orm.module.ts',
    'export class PersistenceModule {}\n'
  );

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
  assert.equal(
    tree.exists(`${root}/infrastructure/persistence/customer.mikro-orm-repository.ts`),
    true
  );
  assert.equal(
    tree.exists(`${root}/infrastructure/persistence/customer.mikro-orm-repository.spec.ts`),
    true
  );
  assert.equal(
    tree.exists(`${root}/infrastructure/http/create-customer/create-customer.controller.ts`),
    true
  );
  const moduleFile = tree.read(`${root}/customers.module.ts`, 'utf8') ?? '';
  assert.match(moduleFile, /MikroOrmModule\.forFeature/);
  assert.match(moduleFile, /CreateCustomerController/);
});

test('nest-local-dev writes Docker Compose and environment files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);

  await nestLocalDevGenerator(tree, { service: 'customers', port: 3001, dbPort: 5433 });

  assert.equal(tree.exists('microservices/customers/docker-compose.yml'), true);
  assert.equal(tree.exists('microservices/customers/.env.example'), true);
  assert.equal(tree.exists('microservices/customers/.env'), true);
  assert.match(tree.read('microservices/customers/docker-compose.yml', 'utf8') ?? '', /5433:5432/);
  assert.match(tree.read('microservices/customers/.env', 'utf8') ?? '', /PORT=3001/);
});

test('nest-local-dev preserves existing files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  tree.write('microservices/customers/.env', 'CUSTOM=value\n');

  await nestLocalDevGenerator(tree, { service: 'customers' });

  assert.match(tree.read('microservices/customers/.env', 'utf8') ?? '', /CUSTOM=value/);
  assert.equal(tree.exists('microservices/customers/docker-compose.yml'), true);
});

test('nest-health adds a health controller and registers terminus', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);

  await nestHealthGenerator(tree, { service: 'customers' });

  assert.equal(tree.exists('microservices/customers/src/health/health.controller.ts'), true);
  assert.match(tree.read('microservices/customers/src/app.module.ts', 'utf8') ?? '', /TerminusModule/);
  assert.match(tree.read('microservices/customers/src/app.module.ts', 'utf8') ?? '', /HealthController/);
});

test('nest-health preserves an existing app.module registration', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  tree.write(
    'microservices/customers/src/app.module.ts',
    `import { Module } from '@nestjs/common';\n\n@Module({\n  imports: [],\n  controllers: [ExistingController],\n})\nexport class AppModule {}\n`
  );

  await nestHealthGenerator(tree, { service: 'customers' });

  const appModule = tree.read('microservices/customers/src/app.module.ts', 'utf8') ?? '';
  assert.match(appModule, /ExistingController/);
  assert.match(appModule, /TerminusModule/);
  assert.match(appModule, /HealthController/);
});

test('nest-feature validates collisions before creating the module', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  seedResult(tree);
  tree.write(
    'microservices/customers/src/modules/customers/domain/customer.ts',
    'export class Customer {}\n'
  );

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
  assert.doesNotMatch(tree.read('microservices/customers/src/app.module.ts', 'utf8') ?? '', /CustomersModule/);
});

test('nest-feature rejects missing MikroORM setup before creating the module', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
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
  assert.doesNotMatch(tree.read('microservices/customers/src/app.module.ts', 'utf8') ?? '', /CustomersModule/);
});







import nestCronJobGenerator from './nest-cron-job/generator.ts';

test('nest-cron-job writes a scheduled job', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestCronJobGenerator(tree, { name: 'cleanup', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/core/scheduling/cleanup.cron.ts', 'utf8') ?? '',
    /@Cron\('0 \* \* \* \*'\)/
  );
});

test('nest-errors writes errors and failure mapper', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/domain/customers.errors.ts', 'utf8') ?? '',
    /export type CustomersError/
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/http/customers.failure.ts', 'utf8') ?? '',
    /NotFoundException/
  );
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/http/customers.failure.spec.ts', 'utf8') ?? '',
    /maps not-found to NotFoundException/
  );
});

test('nest-event writes an event interface', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestEventGenerator(tree, { name: 'customer-created', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/core/events/customer-created.event.ts', 'utf8') ?? '',
    /readonly name: 'customer-created'/
  );
});

test('nest-event-consumer writes a consumer and spec', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
  seedResult(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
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
  const source = tree.read('microservices/customers/src/modules/customers/infrastructure/events/customer-created.consumer.ts', 'utf8') ?? '';
  assert.match(source, /Unsupported customer-created version/);
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/events/customer-created.consumer.spec.ts', 'utf8') ?? '',
    /dispatches supported events to the use case/
  );
});

test('nest-event-publisher writes a publisher scaffold', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
  await nestEventPublisherGenerator(tree, { name: 'customer-created', module: 'customers', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/events/customer-created.publisher.ts', 'utf8') ?? '',
    /publish is not implemented/
  );
});

test('nest-health writes a controller and spec', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestHealthGenerator(tree, { service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/health/health.controller.ts', 'utf8') ?? '',
    /@HealthCheck\(\)/
  );
  assert.match(
    tree.read('microservices/customers/src/health/health.controller.spec.ts', 'utf8') ?? '',
    /checks the NestJS docs endpoint/
  );
});

test('nest-local-dev writes compose and env files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestLocalDevGenerator(tree, { service: 'customers' });
  assert.equal(tree.exists('microservices/customers/docker-compose.yml'), true);
  assert.equal(tree.exists('microservices/customers/.env.example'), true);
});

test('nest-orm-entity writes an ORM entity', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestOrmEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  assert.match(
    tree.read('microservices/customers/src/modules/customers/infrastructure/persistence/customer.orm-entity.ts', 'utf8') ?? '',
    /@PrimaryKey\(\)/
  );
});

test('nest-repository writes findById and save', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  seedResult(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  const source = tree.read('microservices/customers/src/modules/customers/domain/customer.repository.ts', 'utf8') ?? '';
  assert.match(source, /abstract findById/);
  assert.match(source, /abstract save/);
});

test('nest-feature creates a module vertical slice', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedService(tree);
  seedResult(tree);
  await nestFeatureGenerator(tree, {
    service: 'customers',
    module: 'customers',
    entity: 'customer',
    useCase: 'create-customer',
    kind: 'command',
  });
  assert.equal(tree.exists('microservices/customers/src/modules/customers/domain/customer.ts'), true);
  assert.equal(tree.exists('microservices/customers/src/modules/customers/application/create-customer/create-customer.cmd.ts'), true);
});
