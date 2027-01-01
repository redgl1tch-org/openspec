import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertAppExists, assertFileDoesNotExist, moduleRoot } from '../shared/frontend.js';
import { writeModuleShell } from '../shared/frontend-wiring.js';
import type { AngularModuleGeneratorSchema } from './schema.js';

export default async function angularModuleGenerator(tree: Tree, schema: AngularModuleGeneratorSchema) {
  assertAppExists(tree, schema.app);
  const root = moduleRoot(schema.app, schema.name);
  assertFileDoesNotExist(tree, joinPathFragments(root, `provide-${schema.name}.ts`));
  assertFileDoesNotExist(tree, joinPathFragments(root, 'index.ts'));
  writeModuleShell(tree, schema.app, schema.name);
  await formatFiles(tree);
}
