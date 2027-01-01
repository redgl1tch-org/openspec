import { formatFiles, generateFiles, joinPathFragments, OverwriteStrategy } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libraryGenerator } from '@nx/js';
import { assertProjectDoesNotExist, pinAngularCompatibleVitest, tags } from '../../lib/project.js';

export default async function designSystemGenerator(tree: Tree) {
  assertProjectDoesNotExist(tree, 'packages/frontend/design-system');
  const install = await libraryGenerator(tree, {
    name: 'design-system',
    directory: 'packages/frontend/design-system',
    tags: tags('frontend', 'library', 'shared').join(','),
    bundler: 'tsc',
    unitTestRunner: 'vitest',
    linter: 'eslint',
  });
  generateFiles(
    tree,
    joinPathFragments(__dirname, 'files'),
    'packages/frontend/design-system',
    {},
    { overwriteStrategy: OverwriteStrategy.KeepExisting }
  );
  pinAngularCompatibleVitest(tree);
  await formatFiles(tree);
  return install;
}
