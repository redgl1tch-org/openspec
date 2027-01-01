import { formatFiles, installPackagesTask, runTasksInSerial } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { applicationGenerator } from '@nx/nest';
import { applyNestServiceRepairs } from './nest-microservice.js';
import { assertProjectDoesNotExist, pinAngularCompatibleVitest, tags } from '../../../lib/project.js';
import { assertGeneratorName } from '../../../lib/names.js';
import type { NestServiceGeneratorSchema } from './schema.js';

export default async function nestServiceGenerator(tree: Tree, schema: NestServiceGeneratorSchema) {
  assertGeneratorName(schema.name, 'Nest service name');
  assertProjectDoesNotExist(tree, `microservices/${schema.name}`);
  const installOfficial = await applicationGenerator(tree, {
    name: `${schema.name}-service`,
    directory: `microservices/${schema.name}`,
    tags: tags('backend', 'microservice', schema.scope).join(','),
    unitTestRunner: 'vitest',
    linter: 'eslint',
    e2eTestRunner: 'none',
  });
  const installRepairs = applyNestServiceRepairs(tree, schema.name);
  pinAngularCompatibleVitest(tree);
  await formatFiles(tree);
  return runTasksInSerial(installOfficial, () => {
    installPackagesTask(tree);
    return installRepairs;
  });
}
