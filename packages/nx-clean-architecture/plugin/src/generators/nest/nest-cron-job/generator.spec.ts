import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestCronJobGenerator from './generator.ts';
import { seedNestService } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-cron-job writes a scheduled job', async () => {
  const tree = createWorkspace();
  seedNestService(tree);
  await nestCronJobGenerator(tree, { name: 'cleanup', service: 'customers' });
  assert.match(readTreeFile(tree, 'microservices/customers/src/core/scheduling/cleanup.cron.ts'), /@Cron\('0 \* \* \* \*'\)/);
});
