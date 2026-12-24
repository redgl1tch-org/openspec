import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify, unimplemented } from '../../lib/names.js';
import type { NestEventPublisherGeneratorSchema } from './schema.js';

export default async function nestEventPublisherGenerator(tree: Tree, schema: NestEventPublisherGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const path = joinPathFragments(
    nestModuleRoot(schema.service, schema.module),
    'infrastructure/events',
    `${schema.name}.publisher.ts`
  );
  assertFileDoesNotExist(tree, path);
  const publisher = `${classify(schema.name)}Publisher`;
  tree.write(
    path,
    `export class ${publisher} {
  async publish(_payload: { id: string }): Promise<void> {
    ${unimplemented(`${publisher}.publish`)}
  }
}
`
  );
  await formatFiles(tree);
}
