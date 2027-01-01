import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularFacadeGenerator from '../angular-facade/generator.ts';
import angularFeatureGenerator from './generator.ts';
import {
  seedAngularApp,
  seedAngularDomain,
  seedApiClient,
  seedAppRoutes,
  seedUiLibraries,
} from '../../../../tests/helpers/angular.ts';
import { seedResult } from '../../../../tests/helpers/result.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-feature creates a module and one domain/use-case vertical slice', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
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
    tree.exists('apps/portal/src/app/modules/customers/application/create-customer/create-customer.cmd.ts'),
    true
  );
  assert.equal(tree.exists('apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts'), true);
});

test('angular-feature adds a new slice to an existing module and facade', async () => {
  const tree = createWorkspace();
  await seedAngularDomain(tree);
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
    readTreeFile(tree, 'apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts'),
    /inject\(CreateOrderCommand\)/
  );
});

test('angular-feature optionally adds an HTTP adapter and routed page', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  seedResult(tree);
  seedUiLibraries(tree);
  seedApiClient(tree);
  seedAppRoutes(tree);

  await angularFeatureGenerator(tree, {
    app: 'portal',
    module: 'customers',
    entity: 'customer',
    useCase: 'get-customer',
    kind: 'query',
    page: 'customer-list',
    client: 'customers',
  });

  assert.equal(tree.exists('apps/portal/src/app/modules/customers/infrastructure/http/customer.mapper.ts'), true);
  assert.equal(
    tree.exists('apps/portal/src/app/modules/customers/infrastructure/http/customer.http-repository.ts'),
    true
  );
  assert.equal(tree.exists('apps/portal/src/app/modules/customers/infrastructure/http/customer.mapper.spec.ts'), true);
  assert.equal(
    tree.exists('apps/portal/src/app/modules/customers/infrastructure/http/customer.http-repository.spec.ts'),
    true
  );
  assert.equal(tree.exists('apps/portal/src/app/pages/customer-list/customer-list.page.ts'), true);
  assert.match(readTreeFile(tree, 'apps/portal/src/app/app.routes.ts'), /customer-list/);
});

test('angular-feature validates collisions before creating the module', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  seedResult(tree);
  tree.write('apps/portal/src/app/modules/customers/domain/customer.model.ts', 'export interface Customer {}\n');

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

test('angular-feature rejects an orphaned facade spec before creating the module', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  seedResult(tree);
  tree.write(
    'apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.spec.ts',
    'describe("orphan", () => {});\n'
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
    /already exists/
  );

  assert.equal(tree.exists('apps/portal/src/app/modules/customers/provide-customers.ts'), false);
  assert.equal(tree.exists('apps/portal/src/app/modules/customers/domain/customer.model.ts'), false);
});

test('angular-feature rejects a missing optional API client before creating the module', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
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
