import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertModuleExists, assertUiLibrariesExist, moduleRoot } from '../shared/frontend.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify } from '../../../lib/names.js';
import type { AngularUiComponentGeneratorSchema } from './schema.js';

export default async function angularUiComponentGenerator(
  tree: Tree,
  schema: AngularUiComponentGeneratorSchema
) {
  assertModuleExists(tree, schema.app, schema.module);
  assertUiLibrariesExist(tree);
  const dir = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/ui', schema.name);
  const path = joinPathFragments(dir, `${schema.name}.component.ts`);
  const specPath = joinPathFragments(dir, `${schema.name}.component.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), dir, {
    name: schema.name,
    componentClass: `${classify(schema.name)}Component`,
    tmpl: '',
  });
  await formatFiles(tree);
}
