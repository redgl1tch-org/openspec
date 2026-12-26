import { joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';

export function assertFileDoesNotExist(tree: Tree, path: string): void {
  if (tree.exists(path)) {
    throw new Error(`${path} already exists`);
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
