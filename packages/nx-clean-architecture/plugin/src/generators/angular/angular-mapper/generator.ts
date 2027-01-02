import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertModuleExists, moduleRoot } from '../shared/frontend.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify } from '../../../lib/names.js';
import type { AngularMapperGeneratorSchema } from './schema.js';

export default async function angularMapperGenerator(tree: Tree, schema: AngularMapperGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  const modelPath = joinPathFragments(root, 'domain', `${schema.name}.model.ts`);
  if (!tree.exists(modelPath)) {
    throw new Error(`${modelPath} is missing. Run angular-model.`);
  }
  const path = joinPathFragments(root, 'infrastructure/http', `${schema.name}.mapper.ts`);
  const specPath = joinPathFragments(root, 'infrastructure/http', `${schema.name}.mapper.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const model = classify(schema.name);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), joinPathFragments(root, 'infrastructure/http'), {
    name: schema.name,
    model,
    tmpl: '',
  });
  await formatFiles(tree);
}
