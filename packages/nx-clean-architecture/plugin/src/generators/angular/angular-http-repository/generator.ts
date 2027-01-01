import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertClientExists,
  assertFileDoesNotExist,
  assertModuleExists,
  clientImport,
  moduleRoot,
  } from '../shared/frontend.js';
import { resolveResultImport } from '../../../lib/guards.js';
import { addResultPackageDependency } from '../../../lib/dependencies.js';
import { addProvider, ensureProvideImport, frontendSnippet } from '../shared/frontend-wiring.js';
import { classify, moduleErrorType } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularHttpRepositoryGeneratorSchema } from './schema.js';

export default async function angularHttpRepositoryGenerator(
  tree: Tree,
  schema: AngularHttpRepositoryGeneratorSchema
) {
  assertModuleExists(tree, schema.app, schema.module);
  assertClientExists(tree, schema.client);
  const root = moduleRoot(schema.app, schema.module);
  for (const required of [
    joinPathFragments(root, 'domain', `${schema.name}.model.ts`),
    joinPathFragments(root, 'domain', `${schema.name}.repository.ts`),
    joinPathFragments(root, 'domain', `${schema.module}.errors.ts`),
    joinPathFragments(root, 'infrastructure/http', `${schema.name}.mapper.ts`),
  ]) {
    if (!tree.exists(required)) {
      throw new Error(`${required} is missing`);
    }
  }
  const path = joinPathFragments(root, 'infrastructure/http', `${schema.name}.http-repository.ts`);
  const specPath = joinPathFragments(root, 'infrastructure/http', `${schema.name}.http-repository.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const model = classify(schema.name);
  const resultImport = resolveResultImport(tree);
  const install = addResultPackageDependency(tree, resultImport);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'http-repository.ts'), {
      resultImport,
      clientImport: clientImport(schema.client),
      model,
      name: schema.name,
      errorType: moduleErrorType(schema.module),
      moduleName: schema.module,
    })
  );
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'http-repository.spec.template.ts'), {
      resultImport,
      model,
      name: schema.name,
      errorType: moduleErrorType(schema.module),
      moduleName: schema.module,
    })
  );
  ensureProvideImport(
    tree,
    schema.app,
    schema.module,
    frontendSnippet('named-import.ts', { symbol: `${model}Repository`, from: `./domain/${schema.name}.repository` })
  );
  ensureProvideImport(
    tree,
    schema.app,
    schema.module,
    frontendSnippet('named-import.ts', {
      symbol: `${model}HttpRepository`,
      from: `./infrastructure/http/${schema.name}.http-repository`,
    })
  );
  addProvider(
    tree,
    schema.app,
    schema.module,
    frontendSnippet('http-repository.provider.ts', {
      repositoryClass: `${model}Repository`,
      httpRepositoryClass: `${model}HttpRepository`,
    })
  );
  await formatFiles(tree);
  return install;
}
