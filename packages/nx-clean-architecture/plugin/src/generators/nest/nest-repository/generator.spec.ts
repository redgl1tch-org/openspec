import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestEntityGenerator from '../nest-entity/generator.ts';
import nestErrorsGenerator from '../nest-errors/generator.ts';
import nestRepositoryGenerator from './generator.ts';
import { seedNestModule } from '../../../../tests/helpers/nest.ts';
import { seedResult } from '../../../../tests/helpers/result.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-repository requires entity, errors and Result', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  await assert.rejects(
    () => nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' }),
    /customer.ts|errors|Result/
  );
});

test('nest-repository writes findById and save', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  seedResult(tree);
  await nestEntityGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  await nestErrorsGenerator(tree, { module: 'customers', service: 'customers' });
  await nestRepositoryGenerator(tree, { name: 'customer', module: 'customers', service: 'customers' });
  const source = readTreeFile(tree, 'microservices/customers/src/modules/customers/domain/customer.repository.ts');
  assert.match(source, /abstract findById/);
  assert.match(source, /abstract save/);
  assert.match(source, /@smoke\/arch/);
});
