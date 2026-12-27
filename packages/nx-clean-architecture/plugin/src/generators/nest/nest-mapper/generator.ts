import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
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
  const specPath = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mapper.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const entity = classify(schema.name);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'mapper.ts'), {
      entity,
      name: schema.name,
    })
  );
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'mapper.spec.template.ts'), {
      entity,
      name: schema.name,
    })
  );
  await formatFiles(tree);
}
