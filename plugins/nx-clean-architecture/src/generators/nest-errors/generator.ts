import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { exportFromNestIndex } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { NestErrorsGeneratorSchema } from './schema.js';

export default async function nestErrorsGenerator(tree: Tree, schema: NestErrorsGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  const failurePath = joinPathFragments(root, 'infrastructure/http', `${schema.module}.failure.ts`);
  assertFileDoesNotExist(tree, errorsPath);
  assertFileDoesNotExist(tree, failurePath);
  const errorType = moduleErrorType(schema.module);
  const mapper = `map${classify(schema.module)}Failure`;
  tree.write(errorsPath, `export type ${errorType} = { readonly code: 'unexpected' };\n`);
  tree.write(
    failurePath,
    `import type { ${errorType} } from '../../domain/${schema.module}.errors';

export function ${mapper}(_error: ${errorType}): never {
  ${unimplemented(mapper)}
}
`
  );
  exportFromNestIndex(tree, schema.service, schema.module, `export type { ${errorType} } from './domain/${schema.module}.errors';`);
  await formatFiles(tree);
}
