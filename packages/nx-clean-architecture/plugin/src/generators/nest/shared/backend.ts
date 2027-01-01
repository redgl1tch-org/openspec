import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertGeneratorName } from '../../../lib/names.js';

export function serviceRoot(service: string): string {
  assertGeneratorName(service, 'Nest service name');
  return joinPathFragments('microservices', service);
}

export function nestModuleRoot(service: string, moduleName: string): string {
  assertGeneratorName(moduleName, 'Nest module name');
  return joinPathFragments(serviceRoot(service), 'src/modules', moduleName);
}

export function appModulePath(tree: Tree, service: string): string | undefined {
  const nested = joinPathFragments(serviceRoot(service), 'src/app/app.module.ts');
  if (tree.exists(nested)) {
    return nested;
  }
  const flat = joinPathFragments(serviceRoot(service), 'src/app.module.ts');
  return tree.exists(flat) ? flat : undefined;
}

export function assertServiceExists(tree: Tree, service: string): void {
  if (!tree.exists(joinPathFragments(serviceRoot(service), 'project.json'))) {
    throw new Error(`Nest service ${service} does not exist. Run nest-microservice.`);
  }
}

export function assertNestModuleExists(tree: Tree, service: string, moduleName: string): void {
  assertServiceExists(tree, service);
  if (!tree.exists(joinPathFragments(nestModuleRoot(service, moduleName), `${moduleName}.module.ts`))) {
    throw new Error(`Module ${moduleName} does not exist. Run nest-module.`);
  }
}
