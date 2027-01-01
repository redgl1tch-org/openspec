import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularPageGenerator from './generator.ts';
import { seedAngularApp, seedAngularModule, seedAppRoutes, seedUiLibraries } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';
import { seedResult } from '../../../../tests/helpers/result.ts';

test('angular-page throws when design-system or ui is missing', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  seedAppRoutes(tree);
  await assert.rejects(() => angularPageGenerator(tree, { name: 'create-customer', app: 'portal' }), /design-system|ui/);
});

test('angular-page writes OnPush files and a route', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  seedUiLibraries(tree);
  seedAppRoutes(tree);
  await angularPageGenerator(tree, { name: 'create-customer', app: 'portal' });
  const page = readTreeFile(tree, 'apps/portal/src/app/pages/create-customer/create-customer.page.ts');
  assert.match(page, /ChangeDetectionStrategy.OnPush/);
  assert.match(readTreeFile(tree, 'apps/portal/src/app/pages/create-customer/create-customer.page.html'), /i18n/);
  assert.match(readTreeFile(tree, 'apps/portal/src/app/app.routes.ts'), /create-customer/);
  assert.match(readTreeFile(tree, 'apps/portal/src/app/app.routes.ts'), /loadComponent/);
});

test('angular-page rejects orphaned page files before touching the route table', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  seedUiLibraries(tree);
  seedAppRoutes(tree);
  tree.write('apps/portal/src/app/pages/create-customer/create-customer.page.html', '<p>orphan</p>\n');

  await assert.rejects(
    () => angularPageGenerator(tree, { name: 'create-customer', app: 'portal' }),
    /create-customer\.page\.html already exists/
  );

  assert.equal(tree.exists('apps/portal/src/app/pages/create-customer/create-customer.page.ts'), false);
  assert.equal(readTreeFile(tree, 'apps/portal/src/app/app.routes.ts'), 'export const appRoutes = [];\n');
});

test('angular-page --module requires the facade', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  seedUiLibraries(tree);
  seedAppRoutes(tree);
  await seedAngularModule(tree);
  await assert.rejects(
    () => angularPageGenerator(tree, { name: 'create-customer', app: 'portal', module: 'customers' }),
    /facade/
  );
});

test('angular-page uses camelCase facade field for dashed module names', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  seedUiLibraries(tree);
  seedAppRoutes(tree);
  seedResult(tree);
  await seedAngularModule(tree, { module: 'order-items' });
  tree.write(
    'apps/portal/src/app/modules/order-items/infrastructure/state/order-items.facade.ts',
    'export class OrderItemsFacade {}\n'
  );
  await angularPageGenerator(tree, { name: 'orders', app: 'portal', module: 'order-items' });
  const page = readTreeFile(tree, 'apps/portal/src/app/pages/orders/orders.page.ts');
  assert.match(page, /private readonly orderItems = inject\(OrderItemsFacade\)/);
  assert.doesNotMatch(page, /order-items = inject/);
});
