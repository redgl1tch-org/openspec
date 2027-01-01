import assert from 'node:assert/strict';
import { test } from 'vitest';
import { addAppRoute } from './frontend-wiring.ts';
import { seedAngularApp, seedAppRoutes } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('adding a page route merges imports and does not duplicate existing routes', () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  const routesPath = 'apps/portal/src/app/app.routes.ts';
  seedAppRoutes(
    tree,
    'portal',
    `import { Route } from '@angular/router';
import { provideCustomers } from './modules/customers';

export const appRoutes: Route[] = [
  { path: 'home', loadComponent: () => import('./home.page').then(m => m.HomePage) },
];
`
  );
  addAppRoute(tree, 'portal', 'customer-list', 'customers');
  const once = readTreeFile(tree, routesPath);
  assert.equal((once.match(/provideCustomers/g) ?? []).length, 2);
  assert.match(once, /path: 'home'/);
  assert.match(once, /path: 'customer-list'/);

  assert.throws(() => addAppRoute(tree, 'portal', 'customer-list', 'customers'), /already exists/);
  assert.equal(tree.read(routesPath, 'utf8'), once);
});

test('adding a page route inserts before a wildcard route with double quotes', () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  const routesPath = 'apps/portal/src/app/app.routes.ts';
  seedAppRoutes(
    tree,
    'portal',
    `export const appRoutes = [
  { path: 'home', loadComponent: () => import('./home.page').then(m => m.HomePage) },
  { path: "**", redirectTo: '' }
];
`
  );

  addAppRoute(tree, 'portal', 'customer-list');

  const routes = readTreeFile(tree, routesPath);
  const pageIndex = routes.indexOf("path: 'customer-list'");
  const wildcardIndex = routes.indexOf('"**"');
  assert.notEqual(pageIndex, -1);
  assert.notEqual(wildcardIndex, -1);
  assert.equal(pageIndex < wildcardIndex, true);
  assert.match(routes, /path: 'customer-list'[\s\S]*path: "\*\*"/);
  assert.match(routes, /path: 'home',[\s\S]*path: 'customer-list'/);
});
