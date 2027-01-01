import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  moduleRoot,
  } from '../shared/frontend.js';
import { resolveResultImport } from '../../../lib/guards.js';
import { addResultPackageDependency } from '../../../lib/dependencies.js';
import { wireUseCase, wireUseCaseIntoFacade } from '../shared/frontend-wiring.js';
import { camel, classify, moduleErrorType } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularCommandGeneratorSchema } from './schema.js';

export default async function angularCommandGenerator(tree: Tree, schema: AngularCommandGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.repository}.repository.ts`))) {
    throw new Error(`domain/${schema.repository}.repository.ts is missing. Run angular-repository.`);
  }
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.module}.errors.ts`))) {
    throw new Error(`domain/${schema.module}.errors.ts is missing. Run angular-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const install = addResultPackageDependency(tree, resultImport);
  const path = joinPathFragments(root, 'application', schema.name, `${schema.name}.cmd.ts`);
  const specPath = joinPathFragments(root, 'application', schema.name, `${schema.name}.cmd.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'command.ts'), {
      resultImport,
      repositoryClass: `${classify(schema.repository)}Repository`,
      repository: schema.repository,
      repositoryCamel: camel(schema.repository),
      errorType: moduleErrorType(schema.module),
      moduleName: schema.module,
      useCase: classify(schema.name),
    })
  );
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'command.spec.template.ts'), {
      useCase: classify(schema.name),
      name: schema.name,
    })
  );
  wireUseCase(tree, {
    app: schema.app,
    moduleName: schema.module,
    name: schema.name,
    repository: schema.repository,
    kind: 'cmd',
  });
  wireUseCaseIntoFacade(tree, schema.app, schema.module, schema.name, 'cmd');
  await formatFiles(tree);
  return install;
}
