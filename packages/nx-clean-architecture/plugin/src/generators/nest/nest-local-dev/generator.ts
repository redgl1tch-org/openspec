import { formatFiles, generateFiles, joinPathFragments, OverwriteStrategy } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertServiceExists, serviceRoot } from '../shared/backend.js';
import { assertGeneratorName } from '../../../lib/names.js';
import type { NestLocalDevGeneratorSchema } from './schema.js';

export default async function nestLocalDevGenerator(tree: Tree, schema: NestLocalDevGeneratorSchema) {
  assertGeneratorName(schema.service, 'Nest service name');
  assertServiceExists(tree, schema.service);
  const port = schema.port ?? 3000;
  const dbPort = schema.dbPort ?? 5432;
  const root = serviceRoot(schema.service);

  generateFiles(
    tree,
    joinPathFragments(__dirname, 'files'),
    root,
    { service: schema.service, port, dbPort },
    { overwriteStrategy: OverwriteStrategy.KeepExisting }
  );

  await formatFiles(tree);
}
