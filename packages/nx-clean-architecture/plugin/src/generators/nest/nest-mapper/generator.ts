import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify } from '../../../lib/names.js';
import type { NestMapperGeneratorSchema } from './schema.js';

export default async function nestMapperGenerator(tree: Tree, schema: NestMapperGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  for (const required of [
    joinPathFragments(root, 'domain', `${schema.name}.ts`),
    joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.orm-entity.ts`),
  ]) {
    if (!tree.exists(required)) {
      throw new Error(`${required} is missing`);
    }
  }
  const path = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mapper.ts`);
  const specPath = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mapper.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const entity = classify(schema.name);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), joinPathFragments(root, 'infrastructure/persistence'), {
    name: schema.name,
    entity,
    tmpl: '',
  });
  await formatFiles(tree);
}
