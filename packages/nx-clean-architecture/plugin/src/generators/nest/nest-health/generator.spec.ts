import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestHealthGenerator from './generator.ts';
import nestModuleGenerator from '../nest-module/generator.ts';
import { seedFlatNestService, seedNestService } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-health adds a health controller and registers terminus in a nested app.module', async () => {
  const tree = createWorkspace();
  seedNestService(tree);

  await nestHealthGenerator(tree, { service: 'customers' });

  assert.equal(tree.exists('microservices/customers/src/health/health.controller.ts'), true);
  const appModule = readTreeFile(tree, 'microservices/customers/src/app/app.module.ts');
  assert.match(appModule, /TerminusModule/);
  assert.match(appModule, /HealthController/);
  assert.match(appModule, /from '\.\.\/health\/health\.controller'/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/health/health.controller.ts'), /@HealthCheck\(\)/);
  assert.match(
    readTreeFile(tree, 'microservices/customers/src/health/health.controller.spec.ts'),
    /checks the database on readiness/
  );
  const pkg = JSON.parse(readTreeFile(tree, 'package.json') || '{}');
  assert.equal(pkg.dependencies['@nestjs/terminus'], '^12.0.0');
});

test('nest-health registers terminus in a flat app.module with a flat import path', async () => {
  const tree = createWorkspace();
  seedFlatNestService(tree);

  await nestHealthGenerator(tree, { service: 'customers' });

  const appModule = readTreeFile(tree, 'microservices/customers/src/app.module.ts');
  assert.match(appModule, /TerminusModule/);
  assert.match(appModule, /HealthController/);
  assert.match(appModule, /from '\.\/health\/health\.controller'/);
});

test('nest-health preserves an existing app.module registration', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  tree.write(
    'microservices/customers/src/app/app.module.ts',
    `import { Module } from '@nestjs/common';\n\n@Module({\n  imports: [],\n  controllers: [ExistingController],\n})\nexport class AppModule {}\n`
  );

  await nestHealthGenerator(tree, { service: 'customers' });

  const appModule = readTreeFile(tree, 'microservices/customers/src/app/app.module.ts');
  assert.match(appModule, /ExistingController/);
  assert.match(appModule, /TerminusModule/);
  assert.match(appModule, /HealthController/);
});

test('nest-health registers in an explicit feature module instead of app.module', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  await nestModuleGenerator(tree, { name: 'customers', service: 'customers' });

  await nestHealthGenerator(tree, { service: 'customers', module: 'customers' });

  const featureModule = readTreeFile(tree, 'microservices/customers/src/modules/customers/customers.module.ts');
  assert.match(featureModule, /TerminusModule/);
  assert.match(featureModule, /HealthController/);
  assert.match(featureModule, /from '\.\.\/\.\.\/health\/health\.controller'/);
  const appModule = readTreeFile(tree, 'microservices/customers/src/app/app.module.ts');
  assert.doesNotMatch(appModule, /HealthController/);
});

test('nest-health throws when app.module.ts is missing and no module is provided', async () => {
  const tree = createWorkspace();
  tree.write('microservices/customers/project.json', '{ "name": "customers-service", "root": "microservices/customers" }\n');

  await assert.rejects(() => nestHealthGenerator(tree, { service: 'customers' }), /app\.module\.ts is missing/);
});

test('nest-health adds terminus to a Nest 11 service package', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  tree.write(
    'microservices/customers/package.json',
    JSON.stringify({ name: '@smoke/customers-service', dependencies: { '@nestjs/core': '^11.0.0' } })
  );

  await nestHealthGenerator(tree, { service: 'customers' });

  const servicePkg = JSON.parse(readTreeFile(tree, 'microservices/customers/package.json') || '{}');
  assert.equal(servicePkg.dependencies['@nestjs/terminus'], '^11.0.0');
});
