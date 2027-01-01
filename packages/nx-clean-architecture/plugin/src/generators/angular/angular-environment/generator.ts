import { formatFiles, generateFiles, joinPathFragments, OverwriteStrategy } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertAppExists, appRoot } from '../shared/frontend.js';
import { assertGeneratorName } from '../../../lib/names.js';
import type { AngularEnvironmentGeneratorSchema } from './schema.js';

export default async function angularEnvironmentGenerator(tree: Tree, schema: AngularEnvironmentGeneratorSchema) {
  assertGeneratorName(schema.app, 'Angular app name');
  assertAppExists(tree, schema.app);
  const apiUrl = schema.apiUrl ?? 'http://localhost:3000';
  const envDir = joinPathFragments(appRoot(schema.app), 'src/environments');
  const devPath = joinPathFragments(envDir, 'environment.ts');
  const prodPath = joinPathFragments(envDir, 'environment.prod.ts');

  generateFiles(
    tree,
    joinPathFragments(__dirname, 'files'),
    envDir,
    { apiUrl },
    { overwriteStrategy: OverwriteStrategy.KeepExisting }
  );
  await formatFiles(tree);
}
