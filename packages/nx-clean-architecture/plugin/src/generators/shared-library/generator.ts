import { formatFiles, generateFiles, joinPathFragments, OverwriteStrategy } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libraryGenerator } from '@nx/js';
import { assertProjectDoesNotExist, pinAngularCompatibleVitest, tags } from '../../lib/project.js';
import type { SharedLibraryGeneratorSchema } from './schema.js';

export default async function sharedLibraryGenerator(tree: Tree, schema: SharedLibraryGeneratorSchema) {
  if (schema.name === 'result') {
    throw new Error('Do not create packages/shared/result');
  }
  assertProjectDoesNotExist(tree, `packages/shared/${schema.name}`);
  const install = await libraryGenerator(tree, {
    name: schema.name,
    directory: `packages/shared/${schema.name}`,
    tags: tags('shared', 'library', 'shared').join(','),
    bundler: 'tsc',
    unitTestRunner: 'vitest',
    linter: 'eslint',
  });
  generateFiles(
    tree,
    joinPathFragments(__dirname, 'files'),
    `packages/shared/${schema.name}`,
    { name: schema.name },
    { overwriteStrategy: OverwriteStrategy.KeepExisting }
  );
  pinAngularCompatibleVitest(tree);
  await formatFiles(tree);
  return install;
}
