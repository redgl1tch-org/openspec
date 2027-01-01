import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot, serviceRoot } from '../shared/backend.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../../lib/guards.js';
import { addResultPackageDependency } from '../../../lib/dependencies.js';
import { classify, moduleErrorType } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestRepositoryGeneratorSchema } from './schema.js';

export default async function nestRepositoryGenerator(tree: Tree, schema: NestRepositoryGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const entityPath = joinPathFragments(root, 'domain', `${schema.name}.ts`);
  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  if (!tree.exists(entityPath)) {
    throw new Error(`${entityPath} is missing. Run nest-entity.`);
  }
  if (!tree.exists(errorsPath)) {
    throw new Error(`${errorsPath} is missing. Run nest-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const install = addResultPackageDependency(tree, resultImport, serviceRoot(schema.service));
  const path = joinPathFragments(root, 'domain', `${schema.name}.repository.ts`);
  assertFileDoesNotExist(tree, path);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'repository.ts'), {
      resultImport,
      entity: classify(schema.name),
      name: schema.name,
      errorType: moduleErrorType(schema.module),
      moduleName: schema.module,
    })
  );
  await formatFiles(tree);
  return install;
}
