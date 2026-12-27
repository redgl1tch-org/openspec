import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { appModulePath, assertServiceExists, serviceRoot } from '../shared/backend.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { assertGeneratorName } from '../../../lib/names.js';
import { appendDecoratorArrayElement, ensureNamedImport } from '../../../lib/typescript-edits.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestHealthGeneratorSchema } from './schema.js';

export default async function nestHealthGenerator(tree: Tree, schema: NestHealthGeneratorSchema) {
  assertGeneratorName(schema.service, 'Nest service name');
  assertServiceExists(tree, schema.service);

  const root = serviceRoot(schema.service);
  const controllerPath = joinPathFragments(root, 'src/health/health.controller.ts');
  const specPath = joinPathFragments(root, 'src/health/health.controller.spec.ts');
  assertFileDoesNotExist(tree, controllerPath);
  assertFileDoesNotExist(tree, specPath);

  tree.write(controllerPath, renderTemplate(generatorTemplate(import.meta.url, 'health.controller.ts')));
  tree.write(specPath, renderTemplate(generatorTemplate(import.meta.url, 'health.controller.spec.template.ts')));

  const appModule = appModulePath(tree, schema.service);
  if (appModule) {
    const current = tree.read(appModule, 'utf8') ?? '';
    const withTerminusImport = ensureNamedImport(current, 'TerminusModule', '@nestjs/terminus', appModule);
    const withControllerImport = ensureNamedImport(withTerminusImport, 'HealthController', './health/health.controller', appModule);
    const withTerminus = appendDecoratorArrayElement(withControllerImport, 'Module', 'imports', 'TerminusModule', appModule);
    const updated = appendDecoratorArrayElement(withTerminus, 'Module', 'controllers', 'HealthController', appModule);
    tree.write(appModule, updated);
  }

  await formatFiles(tree);
}
