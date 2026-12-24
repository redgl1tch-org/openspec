import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../../lib/frontend.js';
import { exportFromIndex } from '../../lib/frontend-wiring.js';
import { moduleErrorType } from '../../lib/names.js';
import type { AngularErrorsGeneratorSchema } from './schema.js';

export default async function angularErrorsGenerator(tree: Tree, schema: AngularErrorsGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const path = joinPathFragments(moduleRoot(schema.app, schema.module), 'domain', `${schema.module}.errors.ts`);
  assertFileDoesNotExist(tree, path);
  const errorType = moduleErrorType(schema.module);
  tree.write(path, `export type ${errorType} = { readonly code: 'unexpected' };\n`);
  exportFromIndex(tree, schema.app, schema.module, `export type { ${errorType} } from './domain/${schema.module}.errors';`);
  await formatFiles(tree);
}
