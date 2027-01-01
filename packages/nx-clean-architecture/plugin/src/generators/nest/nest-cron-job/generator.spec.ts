import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestCronJobGenerator from './generator.ts';
import { seedNestModule, seedNestService } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-cron-job writes a scheduled job and adds @nestjs/schedule', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  await nestCronJobGenerator(tree, { name: 'cleanup', service: 'customers' });
  const cron = readTreeFile(tree, 'microservices/customers/src/core/scheduling/cleanup.cron.ts');
  assert.match(cron, /@Cron\('0 \* \* \* \*'\)/);
  assert.match(cron, /@Injectable\(\)/);
  assert.equal(tree.exists('microservices/customers/src/core/scheduling/cleanup.cron.spec.ts'), true);
  const appModule = readTreeFile(tree, 'microservices/customers/src/app/app.module.ts');
  assert.match(appModule, /ScheduleModule\.forRoot\(\)/);
  assert.match(appModule, /providers: \[CleanupCronJob\]/);
  assert.match(appModule, /from '\.\.\/core\/scheduling\/cleanup\.cron'/);
  const pkg = JSON.parse(readTreeFile(tree, 'package.json') || '{}');
  assert.equal(pkg.dependencies['@nestjs/schedule'], '^12.0.0');
});

test('nest-cron-job registers a module-scoped job as a module provider', async () => {
  const tree = createWorkspace();
  await seedNestModule(tree);
  await nestCronJobGenerator(tree, { name: 'cleanup', service: 'customers', module: 'customers' });
  const featureModule = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/customers.module.ts'
  );
  assert.match(featureModule, /CleanupCronJob/);
  assert.match(featureModule, /providers: \[CleanupCronJob\]/);
  assert.match(featureModule, /from '\.\/infrastructure\/scheduling\/cleanup\.cron'/);
  assert.match(
    readTreeFile(tree, 'microservices/customers/src/app/app.module.ts'),
    /ScheduleModule\.forRoot\(\)/
  );
});

test('nest-cron-job registers ScheduleModule once across multiple jobs', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  await nestCronJobGenerator(tree, { name: 'cleanup', service: 'customers' });
  await nestCronJobGenerator(tree, { name: 'archive', service: 'customers' });
  const appModule = readTreeFile(tree, 'microservices/customers/src/app/app.module.ts');
  assert.equal((appModule.match(/ScheduleModule/g) ?? []).length, 2);
  assert.equal((appModule.match(/ScheduleModule\.forRoot\(\)/g) ?? []).length, 1);
  assert.match(appModule, /providers: \[CleanupCronJob, ArchiveCronJob\]/);
});

test('nest-cron-job uses the Nest 11 schedule line in older workspaces', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  tree.write(
    'microservices/customers/package.json',
    JSON.stringify({ name: '@smoke/customers-service', dependencies: { '@nestjs/core': '^11.0.0' } })
  );
  await nestCronJobGenerator(tree, { name: 'cleanup', service: 'customers' });
  const servicePkg = JSON.parse(readTreeFile(tree, 'microservices/customers/package.json') || '{}');
  assert.equal(servicePkg.dependencies['@nestjs/schedule'], '^6.0.0');
});
