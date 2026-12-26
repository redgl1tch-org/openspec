import { formatFiles, installPackagesTask, readProjectConfiguration, runTasksInSerial } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { applicationGenerator } from '@nx/angular/generators';
import { applyAngularApplicationRepairs, applyAngularLocalize } from './angular-application.js';
import { assertProjectDoesNotExist, tags } from '../../../lib/project.js';
import { assertGeneratorName } from '../../../lib/names.js';
import type { AngularApplicationGeneratorSchema } from './schema.js';

function apiOrigin(tree: Tree, backendProject?: string): string {
  if (!backendProject) {
    return 'http://localhost:3000';
  }
  if (!tree.exists(`microservices/${backendProject}/project.json`)) {
    throw new Error(`Backend project ${backendProject} does not exist`);
  }
  const project = readProjectConfiguration(tree, backendProject);
  const port = project.targets?.serve?.options?.port ?? 3000;
  return `http://localhost:${port}`;
}

export default async function angularApplicationGenerator(
  tree: Tree,
  schema: AngularApplicationGeneratorSchema
) {
  assertGeneratorName(schema.name, 'Angular app name');
  assertProjectDoesNotExist(tree, `apps/${schema.name}`);
  const port = schema.port ?? 4300;
  const install = await applicationGenerator(tree, {
    name: schema.name,
    directory: `apps/${schema.name}`,
    tags: tags('frontend', 'app', schema.scope).join(','),
    routing: true,
    style: 'css',
    prefix: 'app',
    strict: true,
    unitTestRunner: 'vitest-angular',
    e2eTestRunner: 'playwright',
    linter: 'eslint',
  });
  applyAngularApplicationRepairs(tree, {
    name: schema.name,
    port,
    apiOrigin: apiOrigin(tree, schema.backendProject),
  });
  applyAngularLocalize(tree, schema.name);
  await formatFiles(tree);
  return runTasksInSerial(install, () => installPackagesTask(tree));
}
