import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularErrorsGenerator from '../angular-errors/generator.ts';
import angularModelGenerator from '../angular-model/generator.ts';
import angularRepositoryGenerator from './generator.ts';
import { seedAngularApp, seedAngularModule } from '../../../../tests/helpers/angular.ts';
import { seedResult } from '../../../../tests/helpers/result.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-repository requires model, errors and Result', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  await seedAngularModule(tree);
  await assert.rejects(
    () => angularRepositoryGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' }),
    /model|errors|Result/
  );
});

test('angular-repository writes an abstract CustomerRepository', async () => {
  const tree = createWorkspace();
  seedAngularApp(tree);
  seedResult(tree);
  await seedAngularModule(tree);
  await angularErrorsGenerator(tree, { module: 'customers', app: 'portal' });
  await angularModelGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  await angularRepositoryGenerator(tree, { name: 'customer', module: 'customers', app: 'portal' });
  const source = readTreeFile(tree, 'apps/portal/src/app/modules/customers/domain/customer.repository.ts');
  assert.match(source, /export abstract class CustomerRepository/);
  assert.match(source, /findById\(id: string\): Promise<Result<Customer, CustomersError>>/);
  assert.match(source, /@smoke\/arch/);
});
