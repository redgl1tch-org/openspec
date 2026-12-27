import assert from 'node:assert/strict';
import { test } from 'vitest';
import { assertProjectDoesNotExist, pinAngularCompatibleVitest } from './project.ts';
import { createWorkspace, readTreeFile } from '../../tests/helpers/workspace.ts';

test('pinAngularCompatibleVitest rewrites vitest 5 to the Angular 22 range', () => {
  const tree = createWorkspace();
  tree.write('package.json', JSON.stringify({ devDependencies: { vitest: '^5.0.0' } }));
  pinAngularCompatibleVitest(tree);
  assert.equal(JSON.parse(readTreeFile(tree, 'package.json') || '{}').devDependencies.vitest, '^4.0.8');
});

test('assertProjectDoesNotExist throws when the project root exists', () => {
  const tree = createWorkspace();
  tree.write('apps/portal/project.json', '{}\n');
  assert.throws(() => assertProjectDoesNotExist(tree, 'apps/portal'), /already exists/);
});
