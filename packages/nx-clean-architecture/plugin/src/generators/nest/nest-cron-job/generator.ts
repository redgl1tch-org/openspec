import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { appModulePath, assertServiceExists, assertNestModuleExists, serviceRoot, nestModuleRoot } from '../shared/backend.js';
import { addModuleProvider, backendSnippet, ensureModuleImport, resolveUseCase } from '../shared/backend-wiring.js';
import { addDependenciesToProject, nestPackageRange } from '../../../lib/dependencies.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { camel, classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import { appendDecoratorArrayElement, ensureNamedImport } from '../../../lib/typescript-edits.js';
import type { NestCronJobGeneratorSchema } from './schema.js';

export default async function nestCronJobGenerator(tree: Tree, schema: NestCronJobGeneratorSchema) {
  assertServiceExists(tree, schema.service);
  const hasModule = Boolean(schema.module);
  const hasUseCase = Boolean(schema.useCase);
  if (hasModule) assertNestModuleExists(tree, schema.service, schema.module!);
  let useCase: ReturnType<typeof resolveUseCase> | undefined;
  if (hasUseCase) {
    if (!hasModule) throw new Error('useCase requires module');
    useCase = resolveUseCase(tree, schema.service, schema.module!, schema.useCase!);
  }
  const appModule = appModulePath(tree, schema.service);
  if (!appModule) {
    throw new Error(`Nest app.module.ts is missing for service ${schema.service}`);
  }

  const base = hasModule
    ? nestModuleRoot(schema.service, schema.module!)
    : joinPathFragments(serviceRoot(schema.service), 'src');
  const dir = hasModule ? 'infrastructure/scheduling' : 'core/scheduling';
  const path = joinPathFragments(base, dir, `${schema.name}.cron.ts`);
  const specPath = joinPathFragments(base, dir, `${schema.name}.cron.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const className = `${classify(schema.name)}CronJob`;

  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'cron-job.ts'), {
      className,
      expression: schema.expression || '0 * * * *',
      useCaseClass: hasUseCase ? useCase!.className : '',
      useCaseImport: hasUseCase ? useCase!.importPath.replace('../../../application', '../../application') : '',
      useCaseCamel: hasUseCase ? camel(schema.useCase!) : '',
      hasUseCase,
    })
  );
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'cron-job.spec.template.ts'), {
      className,
      name: schema.name,
      hasUseCase,
    })
  );

  let updatedAppModule = ensureNamedImport(
    tree.read(appModule, 'utf8') ?? '',
    'ScheduleModule',
    '@nestjs/schedule',
    appModule
  );
  updatedAppModule = appendDecoratorArrayElement(
    updatedAppModule,
    'Module',
    'imports',
    'ScheduleModule.forRoot()',
    appModule
  );
  if (hasModule) {
    ensureModuleImport(
      tree,
      schema.service,
      schema.module!,
      backendSnippet('named-import.ts', {
        symbol: className,
        from: `./infrastructure/scheduling/${schema.name}.cron`,
      })
    );
    addModuleProvider(tree, schema.service, schema.module!, className);
  } else {
    const from = appModule.endsWith('src/app/app.module.ts')
      ? `../core/scheduling/${schema.name}.cron`
      : `./core/scheduling/${schema.name}.cron`;
    updatedAppModule = ensureNamedImport(updatedAppModule, className, from, appModule);
    updatedAppModule = appendDecoratorArrayElement(
      updatedAppModule,
      'Module',
      'providers',
      className,
      appModule
    );
  }
  tree.write(appModule, updatedAppModule);
  await formatFiles(tree);
  return addDependenciesToProject(tree, serviceRoot(schema.service), {
    '@nestjs/schedule': nestPackageRange(tree, '@nestjs/schedule', serviceRoot(schema.service)),
  });
}
