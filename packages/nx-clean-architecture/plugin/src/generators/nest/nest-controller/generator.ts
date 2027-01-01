import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { addModuleController, backendSnippet, ensureModuleImport, resolveUseCase } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { camel, classify } from '../../../lib/names.js';
import type { NestControllerGeneratorSchema } from './schema.js';

export default async function nestControllerGenerator(tree: Tree, schema: NestControllerGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const failure = joinPathFragments(root, 'infrastructure/http', `${schema.module}.failure.ts`);
  if (!tree.exists(failure)) {
    throw new Error(`${failure} is missing. Run nest-errors.`);
  }
  const useCase = resolveUseCase(tree, schema.service, schema.module, schema.useCase);
  const dir = joinPathFragments(root, 'infrastructure/http', schema.name);
  const controllerPath = joinPathFragments(dir, `${schema.name}.controller.ts`);
  const dtoPath = joinPathFragments(dir, `${schema.name}.dto.ts`);
  const specPath = joinPathFragments(dir, `${schema.name}.controller.spec.ts`);
  assertFileDoesNotExist(tree, controllerPath);
  assertFileDoesNotExist(tree, dtoPath);
  assertFileDoesNotExist(tree, specPath);
  const controller = `${classify(schema.name)}Controller`;
  const request = `${classify(schema.name)}RequestDto`;
  const response = `${classify(schema.name)}ResponseDto`;
  const mapper = `map${classify(schema.module)}Failure`;
  generateFiles(tree, joinPathFragments(__dirname, 'files'), dir, {
    name: schema.name,
    useCaseClass: useCase.className,
    useCaseImport: useCase.importPath,
    mapper,
    moduleName: schema.module,
    request,
    response,
    controller,
    useCaseCamel: camel(schema.useCase),
    kind: useCase.kind,
    tmpl: '',
  });
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    backendSnippet('named-import.ts', {
      symbol: controller,
      from: `./infrastructure/http/${schema.name}/${schema.name}.controller`,
    })
  );
  addModuleController(tree, schema.service, schema.module, controller);
  await formatFiles(tree);
}
