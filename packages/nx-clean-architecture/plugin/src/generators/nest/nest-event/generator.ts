import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertServiceExists, serviceRoot } from '../../../lib/backend.js';
import { assertFileDoesNotExist } from '../../../lib/frontend.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestEventGeneratorSchema } from './schema.js';

export default async function nestEventGenerator(tree: Tree, schema: NestEventGeneratorSchema) {
  assertServiceExists(tree, schema.service);
  const path = joinPathFragments(serviceRoot(schema.service), 'src/core/events', `${schema.name}.event.ts`);
  assertFileDoesNotExist(tree, path);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'event.ts'), {
      eventClass: `${classify(schema.name)}Event`,
      name: schema.name,
    })
  );
  await formatFiles(tree);
}
