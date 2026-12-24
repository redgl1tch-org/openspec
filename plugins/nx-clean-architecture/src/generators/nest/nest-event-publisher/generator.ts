import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../../lib/backend.js';
import { assertFileDoesNotExist } from '../../../lib/frontend.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestEventPublisherGeneratorSchema } from './schema.js';

export default async function nestEventPublisherGenerator(tree: Tree, schema: NestEventPublisherGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const path = joinPathFragments(
    nestModuleRoot(schema.service, schema.module),
    'infrastructure/events',
    `${schema.name}.publisher.ts`
  );
  assertFileDoesNotExist(tree, path);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'publisher.ts'), {
      publisher: `${classify(schema.name)}Publisher`,
    })
  );
  await formatFiles(tree);
}
