import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../../lib/backend.js';
import { resolveUseCase } from '../../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/frontend.js';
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
  assertFileDoesNotExist(tree, path);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'consumer.ts'), {
      useCaseClass: useCase.className,
      useCaseImport: useCase.importPath.replace('../../../application', '../../application'),
      consumer: `${classify(schema.name)}Consumer`,
      useCaseCamel: camel(schema.useCase),
      name: schema.name,
    })
  );
  await formatFiles(tree);
}
