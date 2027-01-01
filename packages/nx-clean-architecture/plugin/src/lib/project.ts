import { joinPathFragments, updateJson } from '@nx/devkit';
import type { Tree } from '@nx/devkit';

export function assertProjectDoesNotExist(tree: Tree, root: string): void {
  if (tree.exists(joinPathFragments(root, 'project.json')) || tree.exists(root)) {
    throw new Error(`Project root ${root} already exists`);
  }
}

export function nestProjectName(service: string): string {
  return `${service}-service`;
}

export function tags(platform: string, type: string, scope: string): string[] {
  return [`platform:${platform}`, `type:${type}`, `scope:${scope}`];
}

export function pinAngularCompatibleVitest(tree: Tree): void {
  if (!tree.exists('package.json')) {
    return;
  }
  updateJson(tree, 'package.json', json => {
    if (json.devDependencies?.vitest) {
      json.devDependencies.vitest = '^4.0.8';
    }
    if (json.dependencies?.vitest) {
      json.dependencies.vitest = '^4.0.8';
    }
    return json;
  });
}
