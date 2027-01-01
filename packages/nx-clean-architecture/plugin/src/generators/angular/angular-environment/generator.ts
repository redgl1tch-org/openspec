import { formatFiles, joinPathFragments, readProjectConfiguration, updateProjectConfiguration } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertAppExists, appRoot } from '../shared/frontend.js';
import { assertGeneratorName } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularEnvironmentGeneratorSchema } from './schema.js';

type FileReplacement = { replace: string; with: string };

function ensureProductionFileReplacement(tree: Tree, app: string, replace: string, withPath: string): void {
  const project = readProjectConfiguration(tree, app);
  project.targets = project.targets ?? {};
  const build = project.targets.build ?? {};
  const configurations = { ...(build.configurations ?? {}) };
  const production = { ...(configurations.production ?? {}) };
  const existing = Array.isArray(production.fileReplacements)
    ? (production.fileReplacements as FileReplacement[])
    : [];
  if (!existing.some(entry => entry?.replace === replace && entry?.with === withPath)) {
    production.fileReplacements = [...existing, { replace, with: withPath }];
  }
  configurations.production = production;
  project.targets.build = { ...build, configurations };
  updateProjectConfiguration(tree, app, project);
}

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
  ensureProductionFileReplacement(tree, schema.app, devPath, prodPath);
  await formatFiles(tree);
}
