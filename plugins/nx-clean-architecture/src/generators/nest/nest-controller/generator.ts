import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../../lib/backend.js';
import { addModuleController, backendSnippet, ensureModuleImport, resolveUseCase } from '../../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/frontend.js';
import { camel, classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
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
  assertFileDoesNotExist(tree, controllerPath);
  assertFileDoesNotExist(tree, dtoPath);
  const controller = `${classify(schema.name)}Controller`;
  const request = `${classify(schema.name)}RequestDto`;
  const response = `${classify(schema.name)}ResponseDto`;
  const mapper = `map${classify(schema.module)}Failure`;
  tree.write(
    dtoPath,
    renderTemplate(generatorTemplate(import.meta.url, 'dto.ts'), { request, response })
  );
  tree.write(
    controllerPath,
    renderTemplate(generatorTemplate(import.meta.url, 'controller.ts'), {
      useCaseClass: useCase.className,
      useCaseImport: useCase.importPath,
      mapper,
      moduleName: schema.module,
      request,
      response,
      name: schema.name,
      controller,
      useCaseCamel: camel(schema.useCase),
    })
  );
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
