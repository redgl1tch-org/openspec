import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertServiceExists, serviceRoot } from '../../lib/backend.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify } from '../../lib/names.js';
import type { NestEventGeneratorSchema } from './schema.js';

export default async function nestEventGenerator(tree: Tree, schema: NestEventGeneratorSchema) {
  assertServiceExists(tree, schema.service);
  const path = joinPathFragments(serviceRoot(schema.service), 'src/core/events', `${schema.name}.event.ts`);
  assertFileDoesNotExist(tree, path);
  const event = `${classify(schema.name)}Event`;
  tree.write(
    path,
    `export interface ${event} {
  readonly name: '${schema.name}';
  readonly version: 1;
  readonly id: string;
}
`
  );
  await formatFiles(tree);
}
