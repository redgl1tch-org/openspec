import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { addModuleProvider, backendSnippet, ensureModuleImport, resolveUseCase } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { camel, classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestEventConsumerGeneratorSchema } from './schema.js';

export default async function nestEventConsumerGenerator(tree: Tree, schema: NestEventConsumerGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const useCase = resolveUseCase(tree, schema.service, schema.module, schema.useCase);
  const path = joinPathFragments(
    nestModuleRoot(schema.service, schema.module),
    'infrastructure/events',
    `${schema.name}.consumer.ts`
  );
  const specPath = joinPathFragments(
    nestModuleRoot(schema.service, schema.module),
    'infrastructure/events',
    `${schema.name}.consumer.spec.ts`
  );
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const consumer = `${classify(schema.name)}Consumer`;
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'consumer.ts'), {
      useCaseClass: useCase.className,
      useCaseImport: useCase.importPath.replace('../../../application', '../../application'),
      consumer,
      useCaseCamel: camel(schema.useCase),
      name: schema.name,
    })
  );
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'consumer.spec.template.ts'), {
      consumer,
      name: schema.name,
    })
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    backendSnippet('named-import.ts', {
      symbol: consumer,
      from: `./infrastructure/events/${schema.name}.consumer`,
    })
  );
  addModuleProvider(tree, schema.service, schema.module, consumer);
  await formatFiles(tree);
}
