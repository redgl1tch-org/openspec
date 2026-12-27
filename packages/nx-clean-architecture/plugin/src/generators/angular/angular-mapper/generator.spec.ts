import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularModelGenerator from '../angular-model/generator.ts';
import angularMapperGenerator from './generator.ts';
import { seedAngularModule } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-mapper writes toDomain and toDto placeholders', async () => {
  const tree = createWorkspace();
  await seedAngularModule(tree);
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  await angularMapperGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  const source = readTreeFile(tree, 'apps/portal/src/app/modules/customers/infrastructure/http/customer.mapper.ts');
  assert.match(source, /export function toDomain/);
  assert.match(source, /export function toDto/);
  assert.match(source, /dto\.id/);
  assert.match(source, /model\.id/);
  const mapperSpec = readTreeFile(tree, 'apps/portal/src/app/modules/customers/infrastructure/http/customer.mapper.spec.ts');
  assert.match(mapperSpec, /maps DTOs to domain models/);
  assert.match(mapperSpec, /maps domain models to DTOs/);
});
