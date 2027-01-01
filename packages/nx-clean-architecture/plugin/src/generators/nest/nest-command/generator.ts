import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot, serviceRoot } from '../shared/backend.js';
import { wireNestUseCase } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../../lib/guards.js';
import { addResultPackageDependency } from '../../../lib/dependencies.js';
import { camel, classify, moduleErrorType } from '../../../lib/names.js';
import type { NestCommandGeneratorSchema } from './schema.js';

export default async function nestCommandGenerator(tree: Tree, schema: NestCommandGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.repository}.repository.ts`))) {
    throw new Error(`domain/${schema.repository}.repository.ts is missing. Run nest-repository.`);
  }
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.module}.errors.ts`))) {
    throw new Error(`domain/${schema.module}.errors.ts is missing. Run nest-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const install = addResultPackageDependency(tree, resultImport, serviceRoot(schema.service));
  const path = joinPathFragments(root, 'application', schema.name, `${schema.name}.cmd.ts`);
  const specPath = joinPathFragments(root, 'application', schema.name, `${schema.name}.cmd.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const entityClass = classify(schema.repository);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), joinPathFragments(root, 'application', schema.name), {
    name: schema.name,
    resultImport,
    repositoryClass: `${classify(schema.repository)}Repository`,
    repository: schema.repository,
    repositoryCamel: camel(schema.repository),
    entityClass,
    errorType: moduleErrorType(schema.module),
    moduleName: schema.module,
    useCase: classify(schema.name),
    tmpl: '',
  });
  wireNestUseCase(tree, {
    service: schema.service,
    moduleName: schema.module,
    name: schema.name,
    repository: schema.repository,
    kind: 'cmd',
  });
  await formatFiles(tree);
  return install;
}
