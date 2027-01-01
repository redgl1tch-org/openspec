import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertServiceExists, serviceRoot } from '../shared/backend.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify } from '../../../lib/names.js';
import type { NestEventGeneratorSchema } from './schema.js';

export default async function nestEventGenerator(tree: Tree, schema: NestEventGeneratorSchema) {
  assertServiceExists(tree, schema.service);
  const path = joinPathFragments(serviceRoot(schema.service), 'src/core/events', `${schema.name}.event.ts`);
  assertFileDoesNotExist(tree, path);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), joinPathFragments(serviceRoot(schema.service), 'src/core/events'), {
    name: schema.name,
    eventClass: `${classify(schema.name)}Event`,
    tmpl: '',
  });
  await formatFiles(tree);
}
