import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  moduleRoot,
  } from '../shared/frontend.js';
import { resolveResultImport } from '../../../lib/guards.js';
import { addResultPackageDependency } from '../../../lib/dependencies.js';
import { classify, moduleErrorType } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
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
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'repository.ts'), {
      resultImport,
      model: classify(schema.name),
      name: schema.name,
      errorType: moduleErrorType(schema.module),
      moduleName: schema.module,
    })
  );
  await formatFiles(tree);
  return install;
}
