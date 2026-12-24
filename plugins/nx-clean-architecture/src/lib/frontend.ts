import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';

export function appRoot(app: string): string {
  return joinPathFragments('apps', app);
}

export function moduleRoot(app: string, moduleName: string): string {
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

function packageExportsResult(tree: Tree, root: string): boolean {
  const index = joinPathFragments(root, 'src/index.ts');
  return tree.exists(index) && /\bResult\b/.test(tree.read(index, 'utf8') ?? '');
}

function packageName(tree: Tree, root: string): string {
  const pkg = JSON.parse(tree.read(joinPathFragments(root, 'package.json'), 'utf8') ?? '{}') as {
    name?: string;
  };
  if (!pkg.name) {
    throw new Error(`${root}/package.json is missing a name`);
  }
  return pkg.name;
}

export function resolveResultImport(tree: Tree): string {
  const arch = 'packages/shared/arch';
  if (tree.exists(joinPathFragments(arch, 'package.json')) && packageExportsResult(tree, arch)) {
    return packageName(tree, arch);
  }
  const matches: string[] = [];
  if (tree.exists('packages/shared')) {
    for (const child of tree.children('packages/shared')) {
      const root = joinPathFragments('packages/shared', child);
      if (root !== arch && packageExportsResult(tree, root)) {
        matches.push(packageName(tree, root));
      }
    }
  }
  if (matches.length === 1) {
    return matches[0];
  }
  throw new Error('No unique shared Result package exists. Reuse or create one with shared-library.');
}

export function assertClientExists(tree: Tree, client: string): void {
  if (!tree.exists(joinPathFragments('packages/frontend/api-clients', client, 'project.json'))) {
    throw new Error(`API client ${client} does not exist. Run api-client.`);
  }
}

export function clientImport(client: string): string {
  return `${client}-api-client`;
}
