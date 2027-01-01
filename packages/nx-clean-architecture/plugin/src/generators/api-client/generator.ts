import { formatFiles } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { writeApiClientProject } from './api-client.js';
import { assertProjectDoesNotExist } from '../../lib/project.js';
import { assertGeneratorName } from '../../lib/names.js';
import type { ApiClientGeneratorSchema } from './schema.js';

export default async function apiClientGenerator(tree: Tree, schema: ApiClientGeneratorSchema) {
  assertGeneratorName(schema.name, 'API client name');
  assertProjectDoesNotExist(tree, `packages/frontend/api-clients/${schema.name}`);
  const install = writeApiClientProject(tree, schema.name);
  await formatFiles(tree);
  return install;
}
