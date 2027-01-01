import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { backendSnippet, exportFromNestIndex } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify, moduleErrorType } from '../../../lib/names.js';
import type { NestErrorsGeneratorSchema } from './schema.js';

export default async function nestErrorsGenerator(tree: Tree, schema: NestErrorsGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const errorsPath = joinPathFragments(root, 'domain', `${schema.module}.errors.ts`);
  const failurePath = joinPathFragments(root, 'infrastructure/http', `${schema.module}.failure.ts`);
  const failureSpecPath = joinPathFragments(root, 'infrastructure/http', `${schema.module}.failure.spec.ts`);
  assertFileDoesNotExist(tree, errorsPath);
  assertFileDoesNotExist(tree, failurePath);
  assertFileDoesNotExist(tree, failureSpecPath);
  const errorType = moduleErrorType(schema.module);
  const mapper = `map${classify(schema.module)}Failure`;
  generateFiles(tree, joinPathFragments(__dirname, 'files'), root, {
    module: schema.module,
    moduleName: schema.module,
    errorType,
    mapper,
    tmpl: '',
  });
  exportFromNestIndex(
    tree,
    schema.service,
    schema.module,
    backendSnippet('index-export-type.ts', { typeName: errorType, from: `domain/${schema.module}.errors` })
  );
  await formatFiles(tree);
}
