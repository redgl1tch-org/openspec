import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { appModulePath, assertNestModuleExists, assertServiceExists, nestModuleRoot, serviceRoot } from '../shared/backend.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../../lib/guards.js';
import { addResultPackageDependency } from '../../../lib/dependencies.js';
import { assertGeneratorName } from '../../../lib/names.js';
import type { NestFeatureGeneratorSchema } from './schema.js';
import nestModuleGenerator from '../nest-module/generator.js';
import nestEntityGenerator from '../nest-entity/generator.js';
import nestErrorsGenerator from '../nest-errors/generator.js';
import nestRepositoryGenerator from '../nest-repository/generator.js';
import nestCommandGenerator from '../nest-command/generator.js';
import nestQueryGenerator from '../nest-query/generator.js';
import nestControllerGenerator from '../nest-controller/generator.js';
import nestOrmEntityGenerator from '../nest-orm-entity/generator.js';
import nestMapperGenerator from '../nest-mapper/generator.js';
import nestMikroOrmRepositoryGenerator from '../nest-mikro-orm-repository/generator.js';

export default async function nestFeatureGenerator(tree: Tree, schema: NestFeatureGeneratorSchema) {
  const repository = schema.repository ?? schema.entity;
  assertServiceExists(tree, schema.service);
  assertGeneratorName(schema.entity, 'Nest entity name');
  assertGeneratorName(repository, 'Nest repository name');
  assertGeneratorName(schema.useCase, 'Nest use case name');
  const resultImport = resolveResultImport(tree);

  const root = nestModuleRoot(schema.service, schema.module);
  const modulePath = joinPathFragments(root, `${schema.module}.module.ts`);
  const moduleIndexPath = joinPathFragments(root, 'index.ts');
  const moduleExists = tree.exists(modulePath);
  if (moduleExists) {
    assertNestModuleExists(tree, schema.service, schema.module);
    if (!tree.exists(moduleIndexPath)) {
      throw new Error(`Nest module ${schema.module} is incomplete: ${moduleIndexPath} is missing`);
    }
  } else if (tree.exists(moduleIndexPath)) {
    throw new Error(`Module ${schema.module} is incomplete: ${moduleIndexPath} exists but ${modulePath} is missing`);
  }
  const rootAppModulePath = appModulePath(tree, schema.service);
  if (!moduleExists && !rootAppModulePath) {
    throw new Error(`Nest app.module.ts is missing for service ${schema.service}`);
  }
  if (schema.persistence && repository !== schema.entity) {
    throw new Error('The MikroORM adapter requires repository to match entity; omit repository or use the same name');
  }

  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  const failurePath = joinPathFragments(root, 'infrastructure/http', `${schema.module}.failure.ts`);
  const failureSpecPath = joinPathFragments(root, 'infrastructure/http', `${schema.module}.failure.spec.ts`);
  if (!moduleExists && (tree.exists(errorsPath) || tree.exists(failurePath) || tree.exists(failureSpecPath))) {
    throw new Error(`Module ${schema.module} is incomplete: error files exist but ${modulePath} is missing`);
  }
  if (tree.exists(errorsPath) !== tree.exists(failurePath)) {
    throw new Error(`Module ${schema.module} has incomplete error setup; both errors and HTTP failure mapper are required`);
  }
  if (!tree.exists(errorsPath)) {
    assertFileDoesNotExist(tree, failureSpecPath);
  }

  const entityPath = joinPathFragments(root, 'domain', `${schema.entity}.ts`);
  const entitySpecPath = joinPathFragments(root, 'domain', `${schema.entity}.spec.ts`);
  const repositoryPath = joinPathFragments(root, 'domain', `${repository}.repository.ts`);
  const commandPath = joinPathFragments(root, 'application', schema.useCase, `${schema.useCase}.cmd.ts`);
  const commandSpecPath = joinPathFragments(
    root,
    'application',
    schema.useCase,
    `${schema.useCase}.cmd.spec.ts`
  );
  const queryPath = joinPathFragments(root, 'application', schema.useCase, `${schema.useCase}.qry.ts`);
  const querySpecPath = joinPathFragments(
    root,
    'application',
    schema.useCase,
    `${schema.useCase}.qry.spec.ts`
  );
  for (const [path, label] of [
    [entityPath, 'entity'],
    [entitySpecPath, 'entity'],
    [repositoryPath, 'repository'],
    [commandPath, 'use case'],
    [commandSpecPath, 'use case'],
    [queryPath, 'use case with the same name'],
    [querySpecPath, 'use case with the same name'],
  ] as const) {
    if (tree.exists(path)) throw new Error(`Cannot create Nest feature: ${label} already exists at ${path}`);
  }

  const ormEntityPath = joinPathFragments(root, 'infrastructure/persistence', `${schema.entity}.orm-entity.ts`);
  const mapperPath = joinPathFragments(root, 'infrastructure/persistence', `${schema.entity}.mapper.ts`);
  const mapperSpecPath = joinPathFragments(
    root,
    'infrastructure/persistence',
    `${schema.entity}.mapper.spec.ts`
  );
  const mikroOrmRepositoryPath = joinPathFragments(
    root,
    'infrastructure/persistence',
    `${schema.entity}.mikro-orm-repository.ts`
  );
  const mikroOrmRepositorySpecPath = joinPathFragments(
    root,
    'infrastructure/persistence',
    `${schema.entity}.mikro-orm-repository.spec.ts`
  );
  if (schema.persistence) {
    assertFileDoesNotExist(tree, ormEntityPath);
    assertFileDoesNotExist(tree, mapperPath);
    assertFileDoesNotExist(tree, mapperSpecPath);
    assertFileDoesNotExist(tree, mikroOrmRepositoryPath);
    assertFileDoesNotExist(tree, mikroOrmRepositorySpecPath);
    if (!tree.exists(joinPathFragments('microservices', schema.service, 'src/core/persistence/mikro-orm.module.ts'))) {
      throw new Error(`MikroORM is not configured for service ${schema.service}. Run nest-service first.`);
    }
  }
  if (schema.controller) {
    for (const file of ['controller.ts', 'dto.ts', 'controller.spec.ts']) {
      assertFileDoesNotExist(
        tree,
        joinPathFragments(root, 'infrastructure/http', schema.useCase, `${schema.useCase}.${file}`)
      );
    }
  }

  if (!moduleExists) {
    await nestModuleGenerator(tree, { name: schema.module, service: schema.service });
  }
  if (!tree.exists(errorsPath)) {
    await nestErrorsGenerator(tree, { module: schema.module, service: schema.service });
  }
  await nestEntityGenerator(tree, { name: schema.entity, module: schema.module, service: schema.service });
  await nestRepositoryGenerator(tree, { name: repository, module: schema.module, service: schema.service });
  if (schema.kind === 'command') {
    await nestCommandGenerator(tree, {
      name: schema.useCase,
      module: schema.module,
      service: schema.service,
      repository,
    });
  } else {
    await nestQueryGenerator(tree, {
      name: schema.useCase,
      module: schema.module,
      service: schema.service,
      repository,
    });
  }
  if (schema.persistence) {
    await nestOrmEntityGenerator(tree, { name: schema.entity, module: schema.module, service: schema.service });
    await nestMapperGenerator(tree, { name: schema.entity, module: schema.module, service: schema.service });
    await nestMikroOrmRepositoryGenerator(tree, {
      name: schema.entity,
      module: schema.module,
      service: schema.service,
    });
  }
  if (schema.controller) {
    await nestControllerGenerator(tree, {
      name: schema.useCase,
      module: schema.module,
      service: schema.service,
      useCase: schema.useCase,
    });
  }
  return addResultPackageDependency(tree, resultImport, serviceRoot(schema.service));
}
