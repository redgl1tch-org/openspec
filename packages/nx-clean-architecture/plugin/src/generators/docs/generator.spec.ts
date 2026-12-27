import assert from 'node:assert/strict';
import { test } from 'vitest';
import { writeDocsProject } from './docs.ts';
import docsGenerator from './generator.ts';
import { createWorkspace, readTreeFile } from '../../../tests/helpers/workspace.ts';

test('writeDocsProject writes zensical nav as a list', () => {
  const tree = createWorkspace();
  writeDocsProject(tree);
  assert.match(readTreeFile(tree, 'docs/zensical.toml'), /docs_dir = "content"/);
  assert.match(readTreeFile(tree, 'docs/zensical.toml'), /nav = \[/);
  assert.doesNotMatch(readTreeFile(tree, 'docs/zensical.toml'), /\[project\.nav\]/);
  assert.equal(tree.exists('docs/content/index.md'), true);
  assert.equal(tree.exists('docs/content/workspace/index.md'), true);
});

test('docs generator fails when docs already exists', async () => {
  const tree = createWorkspace();
  tree.write('docs/project.json', '{ "name": "docs", "root": "docs" }\n');
  await assert.rejects(() => docsGenerator(tree, {}), /already exists/);
});
