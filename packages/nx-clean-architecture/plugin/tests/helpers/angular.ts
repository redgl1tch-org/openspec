import type { Tree } from '@nx/devkit';
import angularErrorsGenerator from '../../src/generators/angular/angular-errors/generator.ts';
import angularModelGenerator from '../../src/generators/angular/angular-model/generator.ts';
import angularModuleGenerator from '../../src/generators/angular/angular-module/generator.ts';
import angularRepositoryGenerator from '../../src/generators/angular/angular-repository/generator.ts';
import { fixture } from './fixtures.ts';
import { seedResult } from './result.ts';

export function seedAngularApp(tree: Tree, app = fixture.app): void {
  tree.write(`apps/${app}/project.json`, `{ "name": "${app}", "root": "apps/${app}" }\n`);
}

export async function seedAngularModule(
  tree: Tree,
  options: { app?: string; module?: string } = {}
): Promise<void> {
  const app = options.app ?? fixture.app;
  const moduleName = options.module ?? fixture.module;
  seedAngularApp(tree, app);
  await angularModuleGenerator(tree, { name: moduleName, app });
}

export async function seedAngularDomain(tree: Tree): Promise<void> {
  seedAngularApp(tree);
  seedResult(tree);
  await angularModuleGenerator(tree, { name: fixture.module, app: fixture.app });
  await angularErrorsGenerator(tree, { module: fixture.module, app: fixture.app });
  await angularModelGenerator(tree, { name: fixture.entity, module: fixture.module, app: fixture.app });
  await angularRepositoryGenerator(tree, { name: fixture.entity, module: fixture.module, app: fixture.app });
}

export function seedUiLibraries(tree: Tree): void {
  tree.write('packages/frontend/design-system/project.json', '{ "name": "design-system" }\n');
  tree.write('packages/frontend/ui/project.json', '{ "name": "ui" }\n');
}

export function seedAppRoutes(tree: Tree, app = fixture.app, source = 'export const appRoutes = [];\n'): void {
  tree.write(`apps/${app}/src/app/app.routes.ts`, source);
}

export function seedApiClient(tree: Tree, client = fixture.module): void {
  tree.write(`packages/frontend/api-clients/${client}/project.json`, `{ "name": "${client}-api-client" }\n`);
}
