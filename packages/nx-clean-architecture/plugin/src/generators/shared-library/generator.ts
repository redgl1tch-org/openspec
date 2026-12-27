import { formatFiles } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libraryGenerator } from '@nx/js';
import { assertProjectDoesNotExist, pinAngularCompatibleVitest, tags } from '../../lib/project.js';
import { generatorTemplate, renderTemplate } from '../../lib/render-template.js';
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
  if (!tree.exists(`packages/shared/${schema.name}/README.md`)) {
    tree.write(
      `packages/shared/${schema.name}/README.md`,
      renderTemplate(generatorTemplate(import.meta.url, 'README.md'), { name: schema.name })
    );
  }
  pinAngularCompatibleVitest(tree);
  await formatFiles(tree);
  return install;
}
