import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestModuleGenerator from './generator.ts';
import { registerNestModule } from '../shared/backend-wiring.ts';
import { seedFlatNestService, seedNestService } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-module writes module shell and registers app.module', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
  assert.match(
    readTreeFile(tree, 'microservices/customers/src/modules/customers/customers.module.ts'),
    /controllers: \[\]/
  );
  assert.match(readTreeFile(tree, 'microservices/customers/src/modules/customers/index.ts'), /CustomersModule/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/app/app.module.ts'), /CustomersModule/);
  registerNestModule(tree, 'customers', 'customers');
  const appModule = readTreeFile(tree, 'microservices/customers/src/app/app.module.ts');
  assert.equal((appModule.match(/CustomersModule/g) ?? []).length, 2);
});

test('nest-module registers in a flat app.module with a flat import path', async () => {
  const tree = createWorkspace();
  seedFlatNestService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });
  const appModule = readTreeFile(tree, 'microservices/customers/src/app.module.ts');
  assert.match(appModule, /from '\.\/modules\/customers'/);
  assert.match(appModule, /CustomersModule/);
});

test('nest-module throws when the module already exists', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  tree.write('microservices/customers/src/modules/customers/customers.module.ts', 'export class CustomersModule {}\n');
  await assert.rejects(() => nestModuleGenerator(tree, { name: 'customers', service: 'customers' }), /already exists/);
});

test('nest-module rejects an orphaned index before touching the app module', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  const appModuleBefore = readTreeFile(tree, 'microservices/customers/src/app/app.module.ts');
  tree.write('microservices/customers/src/modules/customers/index.ts', 'export {};\n');

  await assert.rejects(
    () => nestModuleGenerator(tree, { name: 'customers', service: 'customers' }),
    /index\.ts already exists/
  );

  assert.equal(tree.exists('microservices/customers/src/modules/customers/customers.module.ts'), false);
  assert.equal(readTreeFile(tree, 'microservices/customers/src/app/app.module.ts'), appModuleBefore);
});
