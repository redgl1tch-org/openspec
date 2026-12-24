import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  moduleRoot,
  resolveResultImport,
} from '../../lib/frontend.js';
import { classify, moduleErrorType } from '../../lib/names.js';
import type { AngularRepositoryGeneratorSchema } from './schema.js';

export default async function angularRepositoryGenerator(tree: Tree, schema: AngularRepositoryGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  const modelPath = joinPathFragments(root, 'domain', `${schema.name}.model.ts`);
  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  if (!tree.exists(modelPath)) {
    throw new Error(`${modelPath} is missing. Run angular-model.`);
  }
  if (!tree.exists(errorsPath)) {
    throw new Error(`${errorsPath} is missing. Run angular-errors.`);
  }
  const resultImport = resolveResultImport(tree);
  const path = joinPathFragments(root, 'domain', `${schema.name}.repository.ts`);
  assertFileDoesNotExist(tree, path);
  const model = classify(schema.name);
  tree.write(
    path,
    `import type { Result } from '${resultImport}';
import type { ${model} } from './${schema.name}.model';
import type { ${moduleErrorType(schema.module)} } from './${schema.module}.errors';

export abstract class ${model}Repository {
  abstract findById(id: string): Promise<Result<${model}, ${moduleErrorType(schema.module)}>>;
}
`
  );
  await formatFiles(tree);
}
