import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertAppExists, appRoot } from '../shared/frontend.js';
import { assertGeneratorName } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularEnvironmentGeneratorSchema } from './schema.js';

export default async function angularEnvironmentGenerator(tree: Tree, schema: AngularEnvironmentGeneratorSchema) {
  assertGeneratorName(schema.app, 'Angular app name');
  assertAppExists(tree, schema.app);
  const apiUrl = schema.apiUrl ?? 'http://localhost:3000';
  const envDir = joinPathFragments(appRoot(schema.app), 'src/environments');
  const devPath = joinPathFragments(envDir, 'environment.ts');
  const prodPath = joinPathFragments(envDir, 'environment.prod.ts');

  if (!tree.exists(devPath)) {
    tree.write(devPath, renderTemplate(generatorTemplate(import.meta.url, 'environment.ts'), { apiUrl }));
  }
  if (!tree.exists(prodPath)) {
    tree.write(prodPath, renderTemplate(generatorTemplate(import.meta.url, 'environment.prod.ts'), { apiUrl }));
  }
  await formatFiles(tree);
}
