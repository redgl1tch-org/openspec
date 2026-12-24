import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { resolveUseCase } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { camel, classify } from '../../lib/names.js';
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
  const consumer = `${classify(schema.name)}Consumer`;
  const useCaseImport = useCase.importPath.replace('../../../application', '../../application');
  tree.write(
    path,
    `import { ${useCase.className} } from '${useCaseImport}';

export class ${consumer} {
  constructor(private readonly ${camel(schema.useCase)}: ${useCase.className}) {}

  async handle(event: { version: number; id: string }): Promise<void> {
    if (event.version !== 1) {
      throw new Error('Unsupported ${schema.name} version');
    }
    await this.${camel(schema.useCase)}.exec({ id: event.id });
  }
}
`
  );
  await formatFiles(tree);
}
