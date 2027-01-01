import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  moduleRoot,
  } from '../shared/frontend.js';
import { resolveResultImport } from '../../../lib/guards.js';
import { addResultPackageDependency } from '../../../lib/dependencies.js';
import { classify, moduleErrorType } from '../../../lib/names.js';
import type { AngularRepositoryGeneratorSchema } from './schema.js';

export default async function angularRepositoryGenerator(tree: Tree, schema: AngularRepositoryGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  const modelPath = joinPathFragments(root, 'domain', `${schema.name}.model.ts`);
  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  if (!tree.exists(modelPath)) {
    throw new Error(`${modelPath} is missing. Run angular-model.`);
  }
  if (!tree.exists(errorsPath)) {
    throw new Error(`${errorsPath} is missing. Run angular-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const install = addResultPackageDependency(tree, resultImport);
  const path = joinPathFragments(root, 'domain', `${schema.name}.repository.ts`);
  assertFileDoesNotExist(tree, path);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), joinPathFragments(root, 'domain'), {
    name: schema.name,
    resultImport,
    model: classify(schema.name),
    errorType: moduleErrorType(schema.module),
    moduleName: schema.module,
    tmpl: '',
  });
  await formatFiles(tree);
  return install;
}
