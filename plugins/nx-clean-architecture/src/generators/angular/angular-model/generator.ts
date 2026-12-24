import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../../../lib/frontend.js';
import { exportFromIndex, frontendSnippet } from '../../../lib/frontend-wiring.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularModelGeneratorSchema } from './schema.js';

export default async function angularModelGenerator(tree: Tree, schema: AngularModelGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const path = joinPathFragments(moduleRoot(schema.app, schema.module), 'domain', `${schema.name}.model.ts`);
  assertFileDoesNotExist(tree, path);
  const model = classify(schema.name);
  tree.write(path, renderTemplate(generatorTemplate(import.meta.url, 'model.ts'), { model }));
  exportFromIndex(
    tree,
    schema.app,
    schema.module,
    frontendSnippet('index-export-type.ts', { typeName: model, from: `domain/${schema.name}.model` })
  );
  await formatFiles(tree);
}
