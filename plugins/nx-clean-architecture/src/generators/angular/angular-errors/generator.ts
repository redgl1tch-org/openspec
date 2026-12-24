import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../../../lib/frontend.js';
import { exportFromIndex, frontendSnippet } from '../../../lib/frontend-wiring.js';
import { moduleErrorType } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularErrorsGeneratorSchema } from './schema.js';

export default async function angularErrorsGenerator(tree: Tree, schema: AngularErrorsGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const path = joinPathFragments(moduleRoot(schema.app, schema.module), 'domain', `${schema.module}.errors.ts`);
  assertFileDoesNotExist(tree, path);
  const errorType = moduleErrorType(schema.module);
  tree.write(path, renderTemplate(generatorTemplate(import.meta.url, 'errors.ts'), { errorType }));
  exportFromIndex(
    tree,
    schema.app,
    schema.module,
    frontendSnippet('index-export-type.ts', { typeName: errorType, from: `domain/${schema.module}.errors` })
  );
  await formatFiles(tree);
}
