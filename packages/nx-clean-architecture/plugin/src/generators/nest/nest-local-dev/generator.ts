import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertServiceExists, serviceRoot } from '../shared/backend.js';
import { assertGeneratorName } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestLocalDevGeneratorSchema } from './schema.js';

export default async function nestLocalDevGenerator(tree: Tree, schema: NestLocalDevGeneratorSchema) {
  assertGeneratorName(schema.service, 'Nest service name');
  assertServiceExists(tree, schema.service);
  const port = schema.port ?? 3000;
  const dbPort = schema.dbPort ?? 5432;
  const root = serviceRoot(schema.service);

  const composePath = joinPathFragments(root, 'docker-compose.yml');
  if (!tree.exists(composePath)) {
    tree.write(composePath, renderTemplate(generatorTemplate(import.meta.url, 'docker-compose.yml'), { service: schema.service, dbPort }));
  }

  const envExamplePath = joinPathFragments(root, '.env.example');
  if (!tree.exists(envExamplePath)) {
    tree.write(envExamplePath, renderTemplate(generatorTemplate(import.meta.url, 'env.example'), { service: schema.service, port, dbPort }));
  }

  const envPath = joinPathFragments(root, '.env');
  if (!tree.exists(envPath)) {
    tree.write(envPath, renderTemplate(generatorTemplate(import.meta.url, 'env.example'), { service: schema.service, port, dbPort }));
  }

  await formatFiles(tree);
}
