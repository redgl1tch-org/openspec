import { spawnSync } from 'node:child_process';
import type { Tree } from '@nx/devkit';

export function assertUvAvailable(): void {
  const result = spawnSync('uv', ['--version'], { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error('uv is required to create docs/');
  }
}

export function writeDocsProject(tree: Tree): void {
  tree.write(
    'docs/project.json',
    JSON.stringify(
      {
        name: 'docs',
        root: 'docs',
        tags: ['platform:docs', 'type:docs', 'scope:shared'],
        targets: {
          serve: { executor: 'nx:run-commands', options: { command: 'uv run zensical serve', cwd: 'docs' } },
          build: { executor: 'nx:run-commands', options: { command: 'uv run zensical build', cwd: 'docs' } },
        },
      },
      null,
      2
    ) + '\n'
  );
  tree.write('docs/package.json', '{ "name": "docs", "private": true }\n');
  tree.write('docs/pyproject.toml', '[project]\nname = "docs"\nversion = "0.0.0"\ndependencies = ["zensical"]\n');
  tree.write(
    'docs/zensical.toml',
    `[project]
docs_dir = "content"
site_dir = "site"
nav = [
  { "Home" = "index.md" },
  { "Workspace" = "workspace/index.md" },
]
`
  );
  tree.write(
    'docs/content/index.md',
    '# Workspace\n\n## Documentation\n\nReplace this stub with workspace facts after generation.\n'
  );
  tree.write(
    'docs/content/workspace/index.md',
    '# Workspace\n\n## Shared libraries\n\nReplace this stub with workspace facts after generation.\n'
  );
  tree.write('docs/.gitignore', 'site/\n.venv/\n');
}
