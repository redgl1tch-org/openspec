import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertServiceExists, assertNestModuleExists, serviceRoot, nestModuleRoot } from '../shared/backend.js';
import { resolveUseCase } from '../shared/backend-wiring.js';
import { addDependenciesToProject, nestPackageRange } from '../../../lib/dependencies.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { camel, classify } from '../../../lib/names.js';
import type { NestCronJobGeneratorSchema } from './schema.js';

export default async function nestCronJobGenerator(tree: Tree, schema: NestCronJobGeneratorSchema) {
  assertServiceExists(tree, schema.service);
  const hasModule = Boolean(schema.module);
  const hasUseCase = Boolean(schema.useCase);
  if (hasModule) assertNestModuleExists(tree, schema.service, schema.module!);
  if (hasUseCase && !hasModule) throw new Error('useCase requires module');

  const base = hasModule
    ? nestModuleRoot(schema.service, schema.module!)
    : joinPathFragments(serviceRoot(schema.service), 'src');
  const dir = hasModule ? 'infrastructure/scheduling' : 'core/scheduling';
  const targetDir = joinPathFragments(base, dir);
  const useCase = hasUseCase
    ? resolveUseCase(tree, schema.service, schema.module!, schema.useCase!, targetDir)
    : undefined;
  const path = joinPathFragments(targetDir, `${schema.name}.cron.ts`);
  const specPath = joinPathFragments(targetDir, `${schema.name}.cron.spec.ts`);
  assertFileDoesNotExist(tree, path);
  if (hasUseCase) assertFileDoesNotExist(tree, specPath);

  generateFiles(tree, joinPathFragments(__dirname, 'files/cron'), targetDir, {
    name: schema.name,
    className: `${classify(schema.name)}CronJob`,
    expression: schema.expression || '0 * * * *',
    useCaseClass: useCase?.className ?? '',
    useCaseImport: useCase?.importPath ?? '',
    useCaseCamel: hasUseCase ? camel(schema.useCase!) : '',
    hasUseCase,
    tmpl: '',
  });

  if (hasUseCase) {
    generateFiles(tree, joinPathFragments(__dirname, 'files/spec'), targetDir, {
      name: schema.name,
      className: `${classify(schema.name)}CronJob`,
      tmpl: '',
    });
  }
  await formatFiles(tree);
  return addDependenciesToProject(tree, serviceRoot(schema.service), {
    '@nestjs/schedule': nestPackageRange(tree, '@nestjs/schedule', serviceRoot(schema.service)),
  });
}
