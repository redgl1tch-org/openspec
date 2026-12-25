import { formatFiles, runTasksInSerial } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libraryGenerator, storybookConfigurationGenerator } from '@nx/angular/generators';
import { applyUiLibraryRepairs } from '../../lib/ui-library.js';
import { assertProjectDoesNotExist, tags } from '../../lib/project.js';

export default async function uiLibraryGenerator(tree: Tree) {
  assertProjectDoesNotExist(tree, 'packages/frontend/ui');
  const installLibrary = await libraryGenerator(tree, {
    name: 'ui',
    directory: 'packages/frontend/ui',
    importPath: '@org/ui',
    buildable: true,
    prefix: 'nx',
    standalone: true,
    strict: true,
    tags: tags('frontend', 'library', 'shared').join(','),
    unitTestRunner: 'vitest-angular',
    linter: 'eslint',
  });
  const installStorybook = await storybookConfigurationGenerator(tree, {
    project: 'ui',
    tsConfiguration: true,
    generateStories: false,
    interactionTests: true,
    configureStaticServe: true,
    linter: 'eslint',
  });
  applyUiLibraryRepairs(tree);
  await formatFiles(tree);
  return runTasksInSerial(installLibrary, installStorybook);
}
