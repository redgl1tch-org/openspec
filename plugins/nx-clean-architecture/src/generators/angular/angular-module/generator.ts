import { formatFiles } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertAppExists, assertFileDoesNotExist, moduleRoot } from '../../../lib/frontend.js';
import { writeModuleShell } from '../../../lib/frontend-wiring.js';
import type { AngularModuleGeneratorSchema } from './schema.js';

export default async function angularModuleGenerator(tree: Tree, schema: AngularModuleGeneratorSchema) {
  assertAppExists(tree, schema.app);
  assertFileDoesNotExist(tree, `${moduleRoot(schema.app, schema.name)}/provide-${schema.name}.ts`);
  writeModuleShell(tree, schema.app, schema.name);
  await formatFiles(tree);
}
