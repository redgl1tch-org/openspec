import { spawnSync } from 'node:child_process';
import type { Tree } from '@nx/devkit';
import { libTemplate, renderTemplate } from '../../lib/render-template.js';

export function assertUvAvailable(): void {
  const result = spawnSync('uv', ['--version'], { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error('uv is required to create docs/');
  }
}

export function writeDocsProject(tree: Tree): void {
  tree.write('docs/project.json', renderTemplate(libTemplate('docs/project.json')));
  tree.write('docs/package.json', renderTemplate(libTemplate('docs/package.json')));
  tree.write('docs/pyproject.toml', renderTemplate(libTemplate('docs/pyproject.toml')));
  tree.write('docs/zensical.toml', renderTemplate(libTemplate('docs/zensical.toml')));
  tree.write('docs/content/index.md', renderTemplate(libTemplate('docs/index.md')));
  tree.write('docs/content/workspace/index.md', renderTemplate(libTemplate('docs/workspace-index.md')));
  tree.write('docs/.gitignore', renderTemplate(libTemplate('docs/gitignore')));
}
