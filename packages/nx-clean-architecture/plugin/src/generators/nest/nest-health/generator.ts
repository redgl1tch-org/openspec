import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { appModulePath, assertNestModuleExists, assertServiceExists, nestModuleRoot, serviceRoot } from '../shared/backend.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { addDependenciesToProject, nestPackageRange } from '../../../lib/dependencies.js';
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

  let modulePath: string;
  let controllerImport: string;
  if (schema.module) {
    assertGeneratorName(schema.module, 'Nest module name');
    assertNestModuleExists(tree, schema.service, schema.module);
    modulePath = joinPathFragments(nestModuleRoot(schema.service, schema.module), `${schema.module}.module.ts`);
    controllerImport = '../../health/health.controller';
  } else {
    const appModule = appModulePath(tree, schema.service);
    if (!appModule) {
      throw new Error(
        `Nest app.module.ts is missing for service ${schema.service}. Run nest-service or pass --module.`
      );
    }
    modulePath = appModule;
    controllerImport = appModule.endsWith('src/app/app.module.ts')
      ? '../health/health.controller'
      : './health/health.controller';
  }

  tree.write(controllerPath, renderTemplate(generatorTemplate(import.meta.url, 'health.controller.ts')));
  tree.write(specPath, renderTemplate(generatorTemplate(import.meta.url, 'health.controller.spec.template.ts')));

  const current = tree.read(modulePath, 'utf8') ?? '';
  const withTerminusImport = ensureNamedImport(current, 'TerminusModule', '@nestjs/terminus', modulePath);
  const withControllerImport = ensureNamedImport(
    withTerminusImport,
    'HealthController',
    controllerImport,
    modulePath
  );
  const withTerminus = appendDecoratorArrayElement(
    withControllerImport,
    'Module',
    'imports',
    'TerminusModule',
    modulePath
  );
  const updated = appendDecoratorArrayElement(withTerminus, 'Module', 'controllers', 'HealthController', modulePath);
  tree.write(modulePath, updated);

  await formatFiles(tree);
  return addDependenciesToProject(tree, root, {
    '@nestjs/terminus': nestPackageRange(tree, '@nestjs/terminus', root),
  });
}
