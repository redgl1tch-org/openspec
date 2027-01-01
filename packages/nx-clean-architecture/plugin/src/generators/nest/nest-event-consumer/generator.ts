import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { resolveUseCase } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { camel, classify } from '../../../lib/names.js';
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
  generateFiles(tree, joinPathFragments(__dirname, 'files'), joinPathFragments(nestModuleRoot(schema.service, schema.module), 'infrastructure/events'), {
    name: schema.name,
    useCaseClass: useCase.className,
    useCaseImport: useCase.importPath.replace('../../../application', '../../application'),
    consumer,
    useCaseCamel: camel(schema.useCase),
    tmpl: '',
  });
  await formatFiles(tree);
}
