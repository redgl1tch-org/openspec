import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertModuleExists, moduleRoot } from '../shared/frontend.js';
import { exportFromIndex, frontendSnippet } from '../shared/frontend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify } from '../../../lib/names.js';
import type { AngularModelGeneratorSchema } from './schema.js';

export default async function angularModelGenerator(tree: Tree, schema: AngularModelGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const path = joinPathFragments(moduleRoot(schema.app, schema.module), 'domain', `${schema.name}.model.ts`);
  assertFileDoesNotExist(tree, path);
  const model = classify(schema.name);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), joinPathFragments(moduleRoot(schema.app, schema.module), 'domain'), {
    name: schema.name,
    model,
    tmpl: '',
  });
  exportFromIndex(
    tree,
    schema.app,
    schema.module,
    frontendSnippet('index-export-type.ts', { typeName: model, from: `domain/${schema.name}.model` })
  );
  await formatFiles(tree);
}
