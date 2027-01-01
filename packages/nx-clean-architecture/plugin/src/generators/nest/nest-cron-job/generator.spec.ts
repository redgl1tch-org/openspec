import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestCronJobGenerator from './generator.ts';
import { seedNestService } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-cron-job writes a scheduled job and adds @nestjs/schedule', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  await nestCronJobGenerator(tree, { name: 'cleanup', service: 'customers' });
  assert.match(readTreeFile(tree, 'microservices/customers/src/core/scheduling/cleanup.cron.ts'), /@Cron\('0 \* \* \* \*'\)/);
  const pkg = JSON.parse(readTreeFile(tree, 'package.json') || '{}');
  assert.equal(pkg.dependencies['@nestjs/schedule'], '^12.0.0');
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
