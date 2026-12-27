import assert from 'node:assert/strict';
import { test } from 'vitest';
import { writeApiClientProject } from './api-client.ts';
import { createWorkspace, readTreeFile } from '../../../tests/helpers/workspace.ts';

test('writeApiClientProject creates ng-openapi wiring without generated sources', () => {
  const tree = createWorkspace();
  writeApiClientProject(tree, 'customers');
  assert.equal(tree.exists('packages/frontend/api-clients/customers/project.json'), true);
  assert.match(readTreeFile(tree, 'packages/frontend/api-clients/customers/ng-openapi.mjs'), /clientName/);
  assert.equal(tree.exists('packages/frontend/api-clients/customers/src/generated/index.ts'), false);
});
