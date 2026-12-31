import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestHealthGenerator from './generator.ts';
import { seedNestService } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-health adds a health controller and registers terminus', async () => {
  const tree = createWorkspace();
  seedNestService(tree);

  await nestHealthGenerator(tree, { service: 'customers' });

  assert.equal(tree.exists('microservices/customers/src/health/health.controller.ts'), true);
  assert.match(readTreeFile(tree, 'microservices/customers/src/app.module.ts'), /TerminusModule/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/app.module.ts'), /HealthController/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/health/health.controller.ts'), /@HealthCheck\(\)/);
  assert.match(
    readTreeFile(tree, 'microservices/customers/src/health/health.controller.spec.ts'),
    /checks the database on readiness/
  );
});

test('nest-health preserves an existing app.module registration', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  tree.write(
    'microservices/customers/src/app.module.ts',
    `import { Module } from '@nestjs/common';\n\n@Module({\n  imports: [],\n  controllers: [ExistingController],\n})\nexport class AppModule {}\n`
  );

  await nestHealthGenerator(tree, { service: 'customers' });

  const appModule = readTreeFile(tree, 'microservices/customers/src/app.module.ts');
  assert.match(appModule, /ExistingController/);
  assert.match(appModule, /TerminusModule/);
  assert.match(appModule, /HealthController/);
});
