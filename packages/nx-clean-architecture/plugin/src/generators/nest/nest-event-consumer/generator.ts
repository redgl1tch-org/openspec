import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { resolveUseCase } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { camel, classify } from '../../../lib/names.js';
import type { NestEventConsumerGeneratorSchema } from './schema.js';

export default async function nestEventConsumerGenerator(tree: Tree, schema: NestEventConsumerGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const eventsDir = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'infrastructure/events');
  const useCase = resolveUseCase(tree, schema.service, schema.module, schema.useCase, eventsDir);
  const path = joinPathFragments(eventsDir, `${schema.name}.consumer.ts`);
  const specPath = joinPathFragments(eventsDir, `${schema.name}.consumer.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const consumer = `${classify(schema.name)}Consumer`;
  generateFiles(tree, joinPathFragments(__dirname, 'files'), eventsDir, {
    name: schema.name,
    useCaseClass: useCase.className,
    useCaseImport: useCase.importPath,
    consumer,
    useCaseCamel: camel(schema.useCase),
    tmpl: '',
  });
  await formatFiles(tree);
}
