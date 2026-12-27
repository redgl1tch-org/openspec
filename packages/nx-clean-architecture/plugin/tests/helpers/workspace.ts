import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import type { Tree } from '@nx/devkit';
import { fileURLToPath } from 'node:url';

export type WorkspaceTree = Tree;

export function createWorkspace(): Tree {
  return createTreeWithEmptyWorkspace();
}

export function readTreeFile(tree: Tree, path: string): string {
  return tree.read(path, 'utf8') ?? '';
}

export function repoRoot(): string {
  return fileURLToPath(new URL('../../../../../', import.meta.url));
}
