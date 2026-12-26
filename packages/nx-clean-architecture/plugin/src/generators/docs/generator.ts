import { spawnSync } from 'node:child_process';
import { formatFiles } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertUvAvailable, writeDocsProject } from '../../lib/docs.js';
import { assertProjectDoesNotExist } from '../../lib/project.js';

export default async function docsGenerator(tree: Tree) {
  assertProjectDoesNotExist(tree, 'docs');
  assertUvAvailable();
  writeDocsProject(tree);
  await formatFiles(tree);
  return () => {
    const result = spawnSync('uv', ['lock'], { cwd: 'docs', encoding: 'utf8' });
    if (result.status !== 0) {
      throw new Error(result.stderr || 'uv lock failed');
    }
  };
}
