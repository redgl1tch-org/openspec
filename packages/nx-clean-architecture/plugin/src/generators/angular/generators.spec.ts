import assert from 'node:assert/strict';
import { test } from 'vitest';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { classify, moduleErrorType } from '../../lib/names.ts';
import {
  assertAppExists,
  assertClientExists,
  assertFileDoesNotExist,
  assertModuleExists,
  assertUiLibrariesExist,
  } from './shared/frontend.ts';
import { resolveResultImport } from '../../lib/guards.ts';

test('classify turns kebab-case into PascalCase', () => {
  assert.equal(classify('create-customer'), 'CreateCustomer');
  assert.equal(moduleErrorType('customers'), 'CustomersError');
  assert.throws(() => classify('../customers'), /lowercase kebab-case/);
});

test('assertAppExists throws when the Angular app is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  assert.throws(() => assertAppExists(tree, 'portal'), /angular-application/);
});

test('assertModuleExists throws when provide-<module>.ts is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('apps/portal/project.json', '{ "name": "portal", "root": "apps/portal" }\n');
  assert.throws(() => assertModuleExists(tree, 'portal', 'customers'), /angular-module/);
});

test('assertFileDoesNotExist throws when the artifact exists', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('apps/portal/src/app/modules/customers/index.ts', 'export {};\n');
  assert.throws(
    () => assertFileDoesNotExist(tree, 'apps/portal/src/app/modules/customers/index.ts'),
    /already exists/
  );
});

test('assertUiLibrariesExist throws when design-system or ui is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  assert.throws(() => assertUiLibrariesExist(tree), /design-system|ui/);
});

test('resolveResultImport prefers packages/shared/arch when it exports Result', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('packages/shared/arch/package.json', '{ "name": "@smoke/arch" }\n');
  tree.write('packages/shared/arch/src/index.ts', 'export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n');
  assert.equal(resolveResultImport(tree), '@smoke/arch');
});

test('resolveResultImport fails when no shared package exports Result', () => {
  const tree = createTreeWithEmptyWorkspace();
  assert.throws(() => resolveResultImport(tree), /Result/);
});

test('assertClientExists throws when the api-client package is missing', () => {
  const tree = createTreeWithEmptyWorkspace();
  assert.throws(() => assertClientExists(tree, 'customers'), /api-client/);
});

import angularModuleGenerator from './angular-module/generator.ts';
import angularErrorsGenerator from './angular-errors/generator.ts';
import angularModelGenerator from './angular-model/generator.ts';
import angularRepositoryGenerator from './angular-repository/generator.ts';

function seedApp(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  tree.write('apps/portal/project.json', '{ "name": "portal", "root": "apps/portal" }\n');
}

function seedResult(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  tree.write('packages/shared/arch/package.json', '{ "name": "@smoke/arch" }\n');
  tree.write(
    'packages/shared/arch/src/index.ts',
    'export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n'
  );
}

test('angular-module writes provide and index files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/provide-customers.ts', 'utf8') ?? '',
    /makeEnvironmentProviders\(\[\]\)/
  );
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/index.ts', 'utf8') ?? '',
    /provideCustomers/
  );
});

test('angular-module throws when the module already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  tree.write('apps/portal/src/app/modules/customers/provide-customers.ts', 'export function provideCustomers() {}\n');
  await assert.rejects(() => angularModuleGenerator(tree, { name: 'customers', app: 'portal' }), /already exists/);
});

test('angular-errors writes CustomersError and exports it from index', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularErrorsGenerator(tree, { module: 'customers', app: 'portal' });
  const errors = tree.read('apps/portal/src/app/modules/customers/domain/customers.errors.ts', 'utf8') ?? '';
  assert.match(errors, /export type CustomersError/);
  assert.match(errors, /code: 'not-found'/);
  assert.match(tree.read('apps/portal/src/app/modules/customers/index.ts', 'utf8') ?? '', /CustomersError/);
});

test('angular-model writes an immutable Customer model', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/domain/customer.model.ts', 'utf8') ?? '',
    /readonly id: string/
  );
});

test('angular-repository requires model, errors and Result', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await assert.rejects(
    () => angularRepositoryGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' }),
    /model|errors|Result/
  );
});

test('angular-repository writes an abstract CustomerRepository', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedResult(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularErrorsGenerator(tree, { module: 'customers', app: 'portal' });
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  await angularRepositoryGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  const source = tree.read('apps/portal/src/app/modules/customers/domain/customer.repository.ts', 'utf8') ?? '';
  assert.match(source, /export abstract class CustomerRepository/);
  assert.match(source, /findById\(id: string\): Promise<Result<Customer, CustomersError>>/);
  assert.match(source, /@smoke\/arch/);
});

import angularCommandGenerator from './angular-command/generator.ts';
import angularQueryGenerator from './angular-query/generator.ts';

async function seedDomain(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  seedApp(tree);
  seedResult(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularErrorsGenerator(tree, { module: 'customers', app: 'portal' });
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  await angularRepositoryGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
}

test('angular-command writes exec boilerplate and registers the provider', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  const source =
    tree.read('apps/portal/src/app/modules/customers/application/create-customer/create-customer.cmd.ts', 'utf8') ?? '';
  assert.match(source, /export class CreateCustomerCommand/);
  assert.match(source, /async exec\(/);
  assert.match(source, /CreateCustomerCommand.exec is not implemented/);
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/provide-customers.ts', 'utf8') ?? '',
    /CreateCustomerCommand/
  );
  assert.doesNotMatch(tree.read('apps/portal/src/app/modules/customers/index.ts', 'utf8') ?? '', /CreateCustomerCommand/);
});

test('angular-command throws when the repository is missing', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await assert.rejects(
    () =>
      angularCommandGenerator(tree, {
        name: 'create-customer',
        module: 'customers',
        app: 'portal',
        repository: 'customer',
      }),
    /angular-repository|repository/
  );
});

test('angular-query writes a qry file', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularQueryGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/application/get-customer-by-id/get-customer-by-id.qry.ts', 'utf8') ?? '',
    /export class GetCustomerByIdQuery/
  );
});

import angularMapperGenerator from './angular-mapper/generator.ts';
import angularHttpRepositoryGenerator from './angular-http-repository/generator.ts';

test('angular-mapper writes toDomain and toDto placeholders', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  await angularMapperGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  const source = tree.read('apps/portal/src/app/modules/customers/infrastructure/http/customer.mapper.ts', 'utf8') ?? '';
  assert.match(source, /export function toDomain/);
  assert.match(source, /export function toDto/);
  assert.match(source, /dto\.id/);
  assert.match(source, /model\.id/);
  const mapperSpec = tree.read('apps/portal/src/app/modules/customers/infrastructure/http/customer.mapper.spec.ts', 'utf8') ?? '';
  assert.match(mapperSpec, /maps DTOs to domain models/);
  assert.match(mapperSpec, /maps domain models to DTOs/);
});

test('angular-http-repository requires mapper and client', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await assert.rejects(
    () =>
      angularHttpRepositoryGenerator(tree, {
        name: 'customer',
        module: 'customers',
        app: 'portal',
        client: 'customers',
      }),
    /mapper|api-client/
  );
});

test('angular-http-repository extends the abstract repository and binds the provider', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularMapperGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  tree.write('packages/frontend/api-clients/customers/project.json', '{ "name": "customers-api-client" }\n');
  await angularHttpRepositoryGenerator(tree, {
    name: 'customer',
    module: 'customers',
    app: 'portal',
    client: 'customers',
  });
  const source =
    tree.read('apps/portal/src/app/modules/customers/infrastructure/http/customer.http-repository.ts', 'utf8') ?? '';
  assert.match(source, /export class CustomerHttpRepository extends CustomerRepository/);
  assert.match(source, /customers-api-client/);
  assert.match(source, /this\.api\.findById\(id\)/);
  assert.match(source, /code: 'not-found'/);
  const repositorySpec = tree.read('apps/portal/src/app/modules/customers/infrastructure/http/customer.http-repository.spec.ts', 'utf8') ?? '';
  assert.match(repositorySpec, /returns not-found for a 404 response/);
  assert.match(repositorySpec, /returns unexpected when loading fails/);
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/provide-customers.ts', 'utf8') ?? '',
    /useClass: CustomerHttpRepository/
  );
});

import angularFacadeGenerator from './angular-facade/generator.ts';

test('angular-facade writes readonly status and injects existing use cases', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  await angularFacadeGenerator(tree, { module: 'customers', app: 'portal' });
  const source = tree.read('apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts', 'utf8') ?? '';
  assert.match(source, /export class CustomersFacade/);
  assert.match(source, /asReadonly\(\)/);
  assert.match(source, /inject\(CreateCustomerCommand\)/);
  assert.match(tree.read('apps/portal/src/app/modules/customers/index.ts', 'utf8') ?? '', /CustomersFacade/);
  assert.match(tree.read('apps/portal/src/app/modules/customers/provide-customers.ts', 'utf8') ?? '', /CustomersFacade/);
});

test('a later command updates an existing facade', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularFacadeGenerator(tree, { module: 'customers', app: 'portal' });
  await angularCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts', 'utf8') ?? '',
    /inject\(CreateCustomerCommand\)/
  );
});

import angularPageGenerator from './angular-page/generator.ts';
import angularUiComponentGenerator from './angular-ui-component/generator.ts';
import { addAppRoute } from './shared/frontend-wiring.ts';
import angularFeatureGenerator from './angular-feature/generator.ts';
import angularEnvironmentGenerator from './angular-environment/generator.ts';

function seedUi(tree: ReturnType<typeof createTreeWithEmptyWorkspace>) {
  tree.write('packages/frontend/design-system/project.json', '{ "name": "design-system" }\n');
  tree.write('packages/frontend/ui/project.json', '{ "name": "ui" }\n');
}

test('angular-page throws when design-system or ui is missing', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  tree.write('apps/portal/src/app/app.routes.ts', 'export const appRoutes = [];\n');
  await assert.rejects(() => angularPageGenerator(tree, { name: 'create-customer', app: 'portal' }), /design-system|ui/);
});

test('angular-page writes OnPush files and a route', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedUi(tree);
  tree.write('apps/portal/src/app/app.routes.ts', 'export const appRoutes = [];\n');
  await angularPageGenerator(tree, { name: 'create-customer', app: 'portal' });
  const page = tree.read('apps/portal/src/app/pages/create-customer/create-customer.page.ts', 'utf8') ?? '';
  assert.match(page, /ChangeDetectionStrategy.OnPush/);
  assert.match(tree.read('apps/portal/src/app/pages/create-customer/create-customer.page.html', 'utf8') ?? '', /i18n/);
  assert.match(tree.read('apps/portal/src/app/app.routes.ts', 'utf8') ?? '', /create-customer/);
  assert.match(tree.read('apps/portal/src/app/app.routes.ts', 'utf8') ?? '', /loadComponent/);
});

test('adding a page route merges imports and does not duplicate existing routes', () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  const routesPath = 'apps/portal/src/app/app.routes.ts';
  tree.write(
    routesPath,
    `import { Route } from '@angular/router';
import { provideCustomers } from './modules/customers';

export const appRoutes: Route[] = [
  { path: 'home', loadComponent: () => import('./home.page').then(m => m.HomePage) },
];
`
  );
  addAppRoute(tree, 'portal', 'customer-list', 'customers');
  const once = tree.read(routesPath, 'utf8') ?? '';
  assert.equal((once.match(/provideCustomers/g) ?? []).length, 2);
  assert.match(once, /path: 'home'/);
  assert.match(once, /path: 'customer-list'/);

  assert.throws(() => addAppRoute(tree, 'portal', 'customer-list', 'customers'), /already exists/);
  assert.equal(tree.read(routesPath, 'utf8'), once);
});

test('angular-page --module requires the facade', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedUi(tree);
  tree.write('apps/portal/src/app/app.routes.ts', 'export const appRoutes = [];\n');
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await assert.rejects(
    () => angularPageGenerator(tree, { name: 'create-customer', app: 'portal', module: 'customers' }),
    /facade/
  );
});

test('angular-ui-component writes input/output OnPush files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedUi(tree);
  await angularModuleGenerator(tree, { name: 'customers', app: 'portal' });
  await angularUiComponentGenerator(tree, { name: 'customer-form', module: 'customers', app: 'portal' });
  const source =
    tree.read('apps/portal/src/app/modules/customers/infrastructure/ui/customer-form/customer-form.component.ts', 'utf8') ?? '';
  assert.match(source, /ChangeDetectionStrategy.OnPush/);
  assert.match(source, /input\(/);
});

test('angular-feature creates a module and one domain/use-case vertical slice', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedResult(tree);

  await angularFeatureGenerator(tree, {
    app: 'portal',
    module: 'customers',
    entity: 'customer',
    useCase: 'create-customer',
    kind: 'command',
  });

  assert.equal(tree.exists('apps/portal/src/app/modules/customers/provide-customers.ts'), true);
  assert.equal(tree.exists('apps/portal/src/app/modules/customers/domain/customer.model.ts'), true);
  assert.equal(tree.exists('apps/portal/src/app/modules/customers/domain/customer.repository.ts'), true);
  assert.equal(
    tree.exists(
      'apps/portal/src/app/modules/customers/application/create-customer/create-customer.cmd.ts'
    ),
    true
  );
  assert.equal(
    tree.exists('apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts'),
    true
  );
});

test('angular-feature adds a new slice to an existing module and facade', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await seedDomain(tree);
  await angularFacadeGenerator(tree, { module: 'customers', app: 'portal' });

  await angularFeatureGenerator(tree, {
    app: 'portal',
    module: 'customers',
    entity: 'order',
    useCase: 'create-order',
    kind: 'command',
  });

  assert.equal(tree.exists('apps/portal/src/app/modules/customers/domain/customers.errors.ts'), true);
  assert.equal(tree.exists('apps/portal/src/app/modules/customers/domain/order.repository.ts'), true);
  assert.match(
    tree.read('apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts', 'utf8') ?? '',
    /inject\(CreateOrderCommand\)/
  );
});

test('angular-feature optionally adds an HTTP adapter and routed page', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedResult(tree);
  seedUi(tree);
  tree.write('packages/frontend/api-clients/customers/project.json', '{ "name": "customers-api-client" }\n');
  tree.write('apps/portal/src/app/app.routes.ts', 'export const appRoutes = [];\n');

  await angularFeatureGenerator(tree, {
    app: 'portal',
    module: 'customers',
    entity: 'customer',
    useCase: 'get-customer',
    kind: 'query',
    page: 'customer-list',
    client: 'customers',
  });

  assert.equal(
    tree.exists('apps/portal/src/app/modules/customers/infrastructure/http/customer.mapper.ts'),
    true
  );
  assert.equal(
    tree.exists('apps/portal/src/app/modules/customers/infrastructure/http/customer.http-repository.ts'),
    true
  );
  assert.equal(
    tree.exists('apps/portal/src/app/modules/customers/infrastructure/http/customer.mapper.spec.ts'),
    true
  );
  assert.equal(
    tree.exists('apps/portal/src/app/modules/customers/infrastructure/http/customer.http-repository.spec.ts'),
    true
  );
  assert.equal(tree.exists('apps/portal/src/app/pages/customer-list/customer-list.page.ts'), true);
  assert.match(tree.read('apps/portal/src/app/app.routes.ts', 'utf8') ?? '', /customer-list/);
});

test('angular-environment writes development and production environment files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);

  await angularEnvironmentGenerator(tree, { app: 'portal', apiUrl: 'http://localhost:4000' });

  assert.equal(tree.exists('apps/portal/src/environments/environment.ts'), true);
  assert.equal(tree.exists('apps/portal/src/environments/environment.prod.ts'), true);
  assert.match(tree.read('apps/portal/src/environments/environment.ts', 'utf8') ?? '', /localhost:4000/);
  assert.match(tree.read('apps/portal/src/environments/environment.prod.ts', 'utf8') ?? '', /production: true/);
});

test('angular-environment preserves existing environment files', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  tree.write('apps/portal/src/environments/environment.ts', 'export const environment = { production: false, apiUrl: "custom" };\n');

  await angularEnvironmentGenerator(tree, { app: 'portal' });

  assert.match(tree.read('apps/portal/src/environments/environment.ts', 'utf8') ?? '', /custom/);
  assert.equal(tree.exists('apps/portal/src/environments/environment.prod.ts'), true);
});

test('angular-feature validates collisions before creating the module', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedResult(tree);
  tree.write(
    'apps/portal/src/app/modules/customers/domain/customer.model.ts',
    'export interface Customer {}\n'
  );

  await assert.rejects(
    () =>
      angularFeatureGenerator(tree, {
        app: 'portal',
        module: 'customers',
        entity: 'customer',
        useCase: 'create-customer',
        kind: 'command',
      }),
    /entity already exists/
  );
  assert.equal(tree.exists('apps/portal/src/app/modules/customers/provide-customers.ts'), false);
});

test('angular-feature rejects a missing optional API client before creating the module', async () => {
  const tree = createTreeWithEmptyWorkspace();
  seedApp(tree);
  seedResult(tree);

  await assert.rejects(
    () =>
      angularFeatureGenerator(tree, {
        app: 'portal',
        module: 'customers',
        entity: 'customer',
        useCase: 'get-customer',
        kind: 'query',
        client: 'missing-client',
      }),
    /API client missing-client does not exist/
  );
  assert.equal(tree.exists('apps/portal/src/app/modules/customers/provide-customers.ts'), false);
});
