import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  moduleRoot,
  resolveResultImport,
} from '../../lib/frontend.js';
import { wireUseCase, wireUseCaseIntoFacade } from '../../lib/frontend-wiring.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { AngularCommandGeneratorSchema } from './schema.js';

export default async function angularCommandGenerator(tree: Tree, schema: AngularCommandGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.repository}.repository.ts`))) {
    throw new Error(`domain/${schema.repository}.repository.ts is missing. Run angular-repository.`);
  }
  if (!tree.exists(joinPathFragments(root, 'domain', `${schema.module}.errors.ts`))) {
    throw new Error(`domain/${schema.module}.errors.ts is missing. Run angular-errors.`);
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
  wireUseCase(tree, {
    app: schema.app,
    moduleName: schema.module,
    name: schema.name,
    repository: schema.repository,
    kind: 'cmd',
  });
  wireUseCaseIntoFacade(tree, schema.app, schema.module, schema.name, 'cmd');
  await formatFiles(tree);
}
