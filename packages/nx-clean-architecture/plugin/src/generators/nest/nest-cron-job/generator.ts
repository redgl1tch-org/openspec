import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertServiceExists, assertNestModuleExists, serviceRoot, nestModuleRoot } from '../shared/backend.js';
import { resolveUseCase } from '../shared/backend-wiring.js';
import { addDependenciesToProject, nestPackageRange } from '../../../lib/dependencies.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { camel, classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestCronJobGeneratorSchema } from './schema.js';

export default async function nestCronJobGenerator(tree: Tree, schema: NestCronJobGeneratorSchema) {
  assertServiceExists(tree, schema.service);
  const hasModule = Boolean(schema.module);
  const hasUseCase = Boolean(schema.useCase);
  if (hasModule) assertNestModuleExists(tree, schema.service, schema.module!);
  if (hasUseCase) {
    if (!hasModule) throw new Error('useCase requires module');
    var useCase = resolveUseCase(tree, schema.service, schema.module!, schema.useCase!);
  }

  const base = hasModule
    ? nestModuleRoot(schema.service, schema.module!)
    : joinPathFragments(serviceRoot(schema.service), 'src');
  const dir = hasModule ? 'infrastructure/scheduling' : 'core/scheduling';
  const path = joinPathFragments(base, dir, `${schema.name}.cron.ts`);
  const specPath = joinPathFragments(base, dir, `${schema.name}.cron.spec.ts`);
  assertFileDoesNotExist(tree, path);
  if (hasUseCase) assertFileDoesNotExist(tree, specPath);

  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'cron-job.ts'), {
      className: `${classify(schema.name)}CronJob`,
      expression: schema.expression || '0 * * * *',
      useCaseClass: hasUseCase ? useCase!.className : '',
      useCaseImport: hasUseCase ? useCase!.importPath.replace('../../../application', '../../application') : '',
      useCaseCamel: hasUseCase ? camel(schema.useCase!) : '',
      hasUseCase,
    })
  );
  if (hasUseCase) {
    tree.write(
      specPath,
      renderTemplate(generatorTemplate(import.meta.url, 'cron-job.spec.template.ts'), {
        className: `${classify(schema.name)}CronJob`,
        name: schema.name,
      })
    );
  }
  await formatFiles(tree);
  return addDependenciesToProject(tree, serviceRoot(schema.service), {
    '@nestjs/schedule': nestPackageRange(tree, '@nestjs/schedule', serviceRoot(schema.service)),
  });
}
