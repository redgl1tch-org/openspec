import { formatFiles } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { writeApiClientProject } from '../../lib/api-client.js';
import { assertProjectDoesNotExist } from '../../lib/project.js';
import type { ApiClientGeneratorSchema } from './schema.js';

export default async function apiClientGenerator(tree: Tree, schema: ApiClientGeneratorSchema) {
  assertProjectDoesNotExist(tree, `packages/frontend/api-clients/${schema.name}`);
  writeApiClientProject(tree, schema.name);
  await formatFiles(tree);
}
