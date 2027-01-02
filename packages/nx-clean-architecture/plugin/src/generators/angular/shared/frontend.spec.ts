import assert from 'node:assert/strict';
import { test } from 'vitest';
import { assertAppExists, assertClientExists, assertModuleExists, assertUiLibrariesExist } from './frontend.ts';
import { assertFileDoesNotExist } from '../../../lib/guards.ts';
import { seedAngularApp } from '../../../../tests/helpers/angular.ts';
import { createWorkspace } from '../../../../tests/helpers/workspace.ts';

test('assertAppExists throws when the Angular app is missing', () => {
  const tree = createWorkspace();
  assert.throws(() => assertAppExists(tree, 'portal'), /angular-application/);
});

test('assertModuleExists throws when provide-<module>.ts is missing', () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  assert.throws(() => assertModuleExists(tree, 'portal', 'customers'), /angular-module/);
});

test('assertFileDoesNotExist throws when the artifact exists', () => {
  const tree = createWorkspace();
  tree.write('apps/portal/src/app/modules/customers/index.ts', 'export {};\n');
  assert.throws(
    () => assertFileDoesNotExist(tree, 'apps/portal/src/app/modules/customers/index.ts'),
    /already exists/
  );
});

test('assertUiLibrariesExist throws when design-system or ui is missing', () => {
  const tree = createWorkspace();
  assert.throws(() => assertUiLibrariesExist(tree), /design-system|ui/);
});

test('assertClientExists throws when the api-client package is missing', () => {
  const tree = createWorkspace();
  assert.throws(() => assertClientExists(tree, 'customers'), /api-client/);
});
