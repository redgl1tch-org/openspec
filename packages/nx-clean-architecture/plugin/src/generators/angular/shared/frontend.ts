import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertGeneratorName } from '../../../lib/names.js';

export function appRoot(app: string): string {
  assertGeneratorName(app, 'Angular app name');
  return joinPathFragments('apps', app);
}

export function moduleRoot(app: string, moduleName: string): string {
  assertGeneratorName(moduleName, 'Angular module name');
  return joinPathFragments(appRoot(app), 'src/app/modules', moduleName);
}

export function assertAppExists(tree: Tree, app: string): void {
  if (!tree.exists(joinPathFragments(appRoot(app), 'project.json'))) {
    throw new Error(`Angular app ${app} does not exist. Run angular-application.`);
  }
}

export function assertModuleExists(tree: Tree, app: string, moduleName: string): void {
  assertAppExists(tree, app);
  if (!tree.exists(joinPathFragments(moduleRoot(app, moduleName), `provide-${moduleName}.ts`))) {
    throw new Error(`Module ${moduleName} does not exist. Run angular-module.`);
  }
}

export function assertFileDoesNotExist(tree: Tree, path: string): void {
  if (tree.exists(path)) {
    throw new Error(`${path} already exists`);
  }
}

export function assertUiLibrariesExist(tree: Tree): void {
  if (!tree.exists('packages/frontend/design-system/project.json')) {
    throw new Error('packages/frontend/design-system is missing. Run design-system.');
  }
  if (!tree.exists('packages/frontend/ui/project.json')) {
    throw new Error('packages/frontend/ui is missing. Run ui-library.');
  }
}

export function assertClientExists(tree: Tree, client: string): void {
  if (!tree.exists(joinPathFragments('packages/frontend/api-clients', client, 'project.json'))) {
    throw new Error(`API client ${client} does not exist. Run api-client.`);
  }
}

export function clientImport(client: string): string {
  return `${client}-api-client`;
}
