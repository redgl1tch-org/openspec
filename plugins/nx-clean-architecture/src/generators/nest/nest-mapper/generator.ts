import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../../lib/backend.js';
import { assertFileDoesNotExist } from '../../../lib/frontend.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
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
  assertFileDoesNotExist(tree, path);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'mapper.ts'), {
      entity: classify(schema.name),
      name: schema.name,
    })
  );
  await formatFiles(tree);
}
