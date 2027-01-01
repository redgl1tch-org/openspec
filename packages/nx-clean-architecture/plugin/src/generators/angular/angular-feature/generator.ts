import { joinPathFragments, runTasksInSerial } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertAppExists, assertClientExists, assertModuleExists, assertUiLibrariesExist, moduleRoot } from '../shared/frontend.js';
import { arrayHasStringProperty } from '../../../lib/typescript-edits.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../../lib/guards.js';
import { addResultPackageDependency } from '../../../lib/dependencies.js';
import { assertGeneratorName } from '../../../lib/names.js';
import type { AngularFeatureGeneratorSchema } from './schema.js';
import angularModuleGenerator from '../angular-module/generator.js';
import angularErrorsGenerator from '../angular-errors/generator.js';
import angularModelGenerator from '../angular-model/generator.js';
import angularRepositoryGenerator from '../angular-repository/generator.js';
import angularCommandGenerator from '../angular-command/generator.js';
import angularQueryGenerator from '../angular-query/generator.js';
import angularFacadeGenerator from '../angular-facade/generator.js';
import angularMapperGenerator from '../angular-mapper/generator.js';
import angularHttpRepositoryGenerator from '../angular-http-repository/generator.js';
import angularPageGenerator from '../angular-page/generator.js';

export default async function angularFeatureGenerator(tree: Tree, schema: AngularFeatureGeneratorSchema) {
  const repository = schema.repository ?? schema.entity;
  assertAppExists(tree, schema.app);
  assertGeneratorName(schema.entity, 'Angular entity name');
  assertGeneratorName(repository, 'Angular repository name');
  assertGeneratorName(schema.useCase, 'Angular use case name');
  if (schema.page) assertGeneratorName(schema.page, 'Angular page name');
  if (schema.client) {
    assertGeneratorName(schema.client, 'Angular client name');
    assertClientExists(tree, schema.client);
  }
  if (schema.page) assertUiLibrariesExist(tree);
  const resultImport = resolveResultImport(tree);
  const install = addResultPackageDependency(tree, resultImport);
  const tasks: Array<() => void | Promise<void>> = [install];

  const root = moduleRoot(schema.app, schema.module);
  const providePath = joinPathFragments(root, `provide-${schema.module}.ts`);
  const moduleIndexPath = joinPathFragments(root, 'index.ts');
  const moduleExists = tree.exists(providePath);
  if (moduleExists) {
    assertModuleExists(tree, schema.app, schema.module);
    if (!tree.exists(moduleIndexPath)) {
      throw new Error(`Angular module ${schema.module} is incomplete: ${moduleIndexPath} is missing`);
    }
  } else if (tree.exists(moduleIndexPath)) {
    throw new Error(`Module ${schema.module} is incomplete: ${moduleIndexPath} exists but ${providePath} is missing`);
  }
  if (schema.client && repository !== schema.entity) {
    throw new Error('The generated HTTP adapter requires repository to match entity; omit repository or use the same name');
  }

  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  const entityPath = joinPathFragments(root, 'domain', `${schema.entity}.model.ts`);
  const repositoryPath = joinPathFragments(root, 'domain', `${repository}.repository.ts`);
  const useCasePath = joinPathFragments(
    root,
    'application',
    schema.useCase,
    `${schema.useCase}.${schema.kind === 'command' ? 'cmd' : 'qry'}.ts`
  );
  const alternateUseCasePath = joinPathFragments(
    root,
    'application',
    schema.useCase,
    `${schema.useCase}.${schema.kind === 'command' ? 'qry' : 'cmd'}.ts`
  );
  for (const [path, label] of [
    [entityPath, 'entity'],
    [repositoryPath, 'repository'],
    [useCasePath, 'use case'],
    [alternateUseCasePath, 'use case with the same name'],
  ] as const) {
    if (tree.exists(path)) throw new Error(`Cannot create Angular feature: ${label} already exists at ${path}`);
  }

  const facadePath = joinPathFragments(root, 'infrastructure/state', `${schema.module}.facade.ts`);
  if (schema.client) {
    assertFileDoesNotExist(tree, joinPathFragments(root, 'infrastructure/http', `${schema.entity}.mapper.ts`));
    assertFileDoesNotExist(tree, joinPathFragments(root, 'infrastructure/http', `${schema.entity}.mapper.spec.ts`));
    assertFileDoesNotExist(
      tree,
      joinPathFragments(root, 'infrastructure/http', `${schema.entity}.http-repository.ts`)
    );
    assertFileDoesNotExist(
      tree,
      joinPathFragments(root, 'infrastructure/http', `${schema.entity}.http-repository.spec.ts`)
    );
  }
  if (schema.page) {
    const pageRoot = joinPathFragments('apps', schema.app, 'src/app/pages', schema.page);
    for (const extension of ['ts', 'html', 'scss']) {
      assertFileDoesNotExist(tree, joinPathFragments(pageRoot, `${schema.page}.page.${extension}`));
    }
    const routesPath = joinPathFragments('apps', schema.app, 'src/app/app.routes.ts');
    if (!tree.exists(routesPath)) throw new Error(`${routesPath} is missing export const appRoutes`);
    const routes = tree.read(routesPath, 'utf8') ?? '';
    if (!/export\s+const\s+appRoutes\b/.test(routes)) {
      throw new Error(`${routesPath} is missing export const appRoutes`);
    }
    if (arrayHasStringProperty(routes, 'appRoutes', 'path', schema.page, routesPath)) {
      throw new Error(`Route ${schema.page} already exists`);
    }
  }

  if (!moduleExists) {
    const task = await angularModuleGenerator(tree, { name: schema.module, app: schema.app });
    if (task) tasks.push(task);
  }
  if (!tree.exists(errorsPath)) {
    const task = await angularErrorsGenerator(tree, { module: schema.module, app: schema.app });
    if (task) tasks.push(task);
  }
  const modelTask = await angularModelGenerator(tree, { name: schema.entity, module: schema.module, app: schema.app });
  if (modelTask) tasks.push(modelTask);
  const repositoryTask = await angularRepositoryGenerator(tree, { name: repository, module: schema.module, app: schema.app });
  if (repositoryTask) tasks.push(repositoryTask);
  if (schema.kind === 'command') {
    const task = await angularCommandGenerator(tree, {
      name: schema.useCase,
      module: schema.module,
      app: schema.app,
      repository,
    });
    if (task) tasks.push(task);
  } else {
    const task = await angularQueryGenerator(tree, {
      name: schema.useCase,
      module: schema.module,
      app: schema.app,
      repository,
    });
    if (task) tasks.push(task);
  }
  if (!tree.exists(facadePath)) {
    const task = await angularFacadeGenerator(tree, { module: schema.module, app: schema.app });
    if (task) tasks.push(task);
  }
  if (schema.client) {
    const mapperTask = await angularMapperGenerator(tree, { name: schema.entity, module: schema.module, app: schema.app });
    if (mapperTask) tasks.push(mapperTask);
    const httpTask = await angularHttpRepositoryGenerator(tree, {
      name: schema.entity,
      module: schema.module,
      app: schema.app,
      client: schema.client,
    });
    if (httpTask) tasks.push(httpTask);
  }
  if (schema.page) {
    const task = await angularPageGenerator(tree, { name: schema.page, app: schema.app, module: schema.module });
    if (task) tasks.push(task);
  }
  return runTasksInSerial(...tasks);
}
