import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../lib/frontend.js';
import { classify, moduleErrorType } from '../../lib/names.js';
import type { NestRepositoryGeneratorSchema } from './schema.js';

export default async function nestRepositoryGenerator(tree: Tree, schema: NestRepositoryGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const entityPath = joinPathFragments(root, 'domain', `${schema.name}.ts`);
  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  if (!tree.exists(entityPath)) {
    throw new Error(`${entityPath} is missing. Run nest-entity.`);
  }
  if (!tree.exists(errorsPath)) {
    throw new Error(`${errorsPath} is missing. Run nest-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const path = joinPathFragments(root, 'domain', `${schema.name}.repository.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(
    path,
    `import type { Result } from '${resultImport}';
import type { ${entity} } from './${schema.name}';
import type { ${moduleErrorType(schema.module)} } from './${schema.module}.errors';

export abstract class ${entity}Repository {
  abstract findById(id: string): Promise<Result<${entity}, ${moduleErrorType(schema.module)}>>;
  abstract save(entity: ${entity}): Promise<Result<${entity}, ${moduleErrorType(schema.module)}>>;
}
`
  );
  await formatFiles(tree);
}
