import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertModuleExists, moduleRoot } from '../shared/frontend.js';
import { exportFromIndex, frontendSnippet } from '../shared/frontend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { moduleErrorType } from '../../../lib/names.js';
import type { AngularErrorsGeneratorSchema } from './schema.js';

export default async function angularErrorsGenerator(tree: Tree, schema: AngularErrorsGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  const path = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  assertFileDoesNotExist(tree, path);
  const errorType = moduleErrorType(schema.module);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), joinPathFragments(root, 'domain'), {
    module: schema.module,
    errorType,
    tmpl: '',
  });
  exportFromIndex(
    tree,
    schema.app,
    schema.module,
    frontendSnippet('index-export-type.ts', { typeName: errorType, from: `domain/${schema.module}.errors` })
  );
  await formatFiles(tree);
}
