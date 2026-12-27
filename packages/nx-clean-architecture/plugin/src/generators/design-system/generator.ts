import { formatFiles } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libraryGenerator } from '@nx/js';
import { assertProjectDoesNotExist, pinAngularCompatibleVitest, tags } from '../../lib/project.js';
import { generatorTemplate, renderTemplate } from '../../lib/render-template.js';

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
  if (!tree.exists('packages/frontend/design-system/README.md')) {
    tree.write(
      'packages/frontend/design-system/README.md',
      renderTemplate(generatorTemplate(import.meta.url, 'README.md'))
    );
  }
  pinAngularCompatibleVitest(tree);
  await formatFiles(tree);
  return install;
}
