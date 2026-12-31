import assert from 'node:assert/strict';
import { test } from 'vitest';
import { applyUiLibraryRepairs } from './ui-library.ts';
import { createWorkspace, readTreeFile } from '../../../tests/helpers/workspace.ts';

test('applyUiLibraryRepairs points Storybook outDir outside src and removes the stub', () => {
  const tree = createWorkspace();
  tree.write('packages/frontend/ui/.storybook/tsconfig.json', '{ "compilerOptions": { "outDir": "./src" } }\n');
  tree.write('packages/frontend/ui/src/lib/ui/ui.component.ts', 'export class UiComponent {}\n');
  tree.write('packages/frontend/ui/package.json', '{ "name": "@org/ui" }\n');
  applyUiLibraryRepairs(tree);
  assert.match(readTreeFile(tree, 'packages/frontend/ui/.storybook/tsconfig.json'), /dist\/out-tsc\/ui-storybook/);
  assert.equal(tree.exists('packages/frontend/ui/src/lib/ui/ui.component.ts'), false);
  assert.doesNotMatch(readTreeFile(tree, 'packages/frontend/ui/package.json'), /"tslib"/);
});
