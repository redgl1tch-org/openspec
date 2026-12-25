import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../../lib/backend.js';
import { wireNestUseCase } from '../../../lib/backend-wiring.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../../lib/frontend.js';
import { classify, moduleErrorType } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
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
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'command.ts'), {
      resultImport,
      repositoryClass: `${classify(schema.repository)}Repository`,
      repository: schema.repository,
      errorType: moduleErrorType(schema.module),
      moduleName: schema.module,
      useCase: classify(schema.name),
    })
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
