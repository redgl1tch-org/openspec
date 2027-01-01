import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify } from '../../../lib/names.js';
import type { NestEventPublisherGeneratorSchema } from './schema.js';

export default async function nestEventPublisherGenerator(tree: Tree, schema: NestEventPublisherGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const path = joinPathFragments(
    nestModuleRoot(schema.service, schema.module),
    'infrastructure/events',
    `${schema.name}.publisher.ts`
  );
  assertFileDoesNotExist(tree, path);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), joinPathFragments(nestModuleRoot(schema.service, schema.module), 'infrastructure/events'), {
    name: schema.name,
    publisher: `${classify(schema.name)}Publisher`,
    tmpl: '',
  });
  await formatFiles(tree);
}
