import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot, serviceRoot } from '../shared/backend.js';
import {
  addModuleImportItem,
  addModuleProvider,
  backendSnippet,
  ensureModuleImport,
} from '../shared/backend-wiring.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../../lib/guards.js';
import { addResultPackageDependency } from '../../../lib/dependencies.js';
import { classify, moduleErrorType } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestMikroOrmRepositoryGeneratorSchema } from './schema.js';

export default async function nestMikroOrmRepositoryGenerator(
  tree: Tree,
  schema: NestMikroOrmRepositoryGeneratorSchema
) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  for (const required of [
    joinPathFragments(root, 'domain', `${schema.name}.repository.ts`),
    joinPathFragments(root, 'domain', `${schema.module}.errors.ts`),
    joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.orm-entity.ts`),
    joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mapper.ts`),
  ]) {
    if (!tree.exists(required)) {
      throw new Error(`${required} is missing`);
    }
  }
  const resultImport = resolveResultImport(tree);
  const install = addResultPackageDependency(tree, resultImport, serviceRoot(schema.service));
  const path = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mikro-orm-repository.ts`);
  const specPath = joinPathFragments(
    root,
    'infrastructure/persistence',
    `${schema.name}.mikro-orm-repository.spec.ts`
  );
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const entity = classify(schema.name);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'mikro-orm-repository.ts'), {
      resultImport,
      entity,
      name: schema.name,
      errorType: moduleErrorType(schema.module),
      moduleName: schema.module,
    })
  );
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'mikro-orm-repository.spec.template.ts'), {
      entity,
      name: schema.name,
    })
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    backendSnippet('named-import.ts', { symbol: 'MikroOrmModule', from: '@mikro-orm/nestjs' })
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    backendSnippet('named-import.ts', {
      symbol: `${entity}Repository`,
      from: `./domain/${schema.name}.repository`,
    })
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    backendSnippet('named-import.ts', {
      symbol: `${entity}OrmEntity`,
      from: `./infrastructure/persistence/${schema.name}.orm-entity`,
    })
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    backendSnippet('named-import.ts', {
      symbol: `${entity}MikroOrmRepository`,
      from: `./infrastructure/persistence/${schema.name}.mikro-orm-repository`,
    })
  );
  addModuleImportItem(tree, schema.service, schema.module, backendSnippet('for-feature.ts', { entity }));
  addModuleProvider(
    tree,
    schema.service,
    schema.module,
    backendSnippet('mikro-orm.provider.ts', {
      repositoryClass: `${entity}Repository`,
      mikroOrmRepositoryClass: `${entity}MikroOrmRepository`,
    })
  );
  await formatFiles(tree);
  return install;
}
