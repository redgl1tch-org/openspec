import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { wireNestUseCase } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../lib/frontend.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { NestCommandGeneratorSchema } from './schema.js';

export default async function nestCommandGenerator(tree: Tree, schema: NestCommandGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.repository}.repository.ts`))) {
    throw new Error(`domain/${schema.repository}.repository.ts is missing. Run nest-repository.`);
  }
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.module}.errors.ts`))) {
    throw new Error(`domain/${schema.module}.errors.ts is missing. Run nest-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const path = joinPathFragments(root, 'application', schema.name, `${schema.name}.cmd.ts`);
  assertFileDoesNotExist(tree, path);
  const useCase = classify(schema.name);
  const repo = classify(schema.repository);
  tree.write(
    path,
    `import type { Result } from '${resultImport}';
import { ${repo}Repository } from '../../domain/${schema.repository}.repository';
import type { ${moduleErrorType(schema.module)} } from '../../domain/${schema.module}.errors';

export interface ${useCase}Input {}

export interface ${useCase}Output {}

export class ${useCase}Command {
  constructor(private readonly ${schema.repository}s: ${repo}Repository) {}

  async exec(_input: ${useCase}Input): Promise<Result<${useCase}Output, ${moduleErrorType(schema.module)}>> {
    ${unimplemented(`${useCase}Command.exec`)}
  }
}
`
  );
  wireNestUseCase(tree, {
    service: schema.service,
    moduleName: schema.module,
    name: schema.name,
    repository: schema.repository,
    kind: 'cmd',
  });
  await formatFiles(tree);
}
