import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { addModuleProvider, backendSnippet, ensureModuleImport } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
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
  const publisher = `${classify(schema.name)}Publisher`;
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'publisher.ts'), { publisher })
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    backendSnippet('named-import.ts', {
      symbol: publisher,
      from: `./infrastructure/events/${schema.name}.publisher`,
    })
  );
  addModuleProvider(tree, schema.service, schema.module, publisher);
  await formatFiles(tree);
}
