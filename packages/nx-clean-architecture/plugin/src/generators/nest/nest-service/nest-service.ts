import {
  addDependenciesToPackageJson,
  joinPathFragments,
  readProjectConfiguration,
  updateProjectConfiguration,
} from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libTemplate, renderTemplate } from '../../../lib/render-template.js';
import { assertGeneratorName } from '../../../lib/names.js';
import { appendDecoratorArrayElement, ensureNamedImport } from '../../../lib/typescript-edits.js';

export function applyNestServiceRepairs(tree: Tree, name: string) {
  assertGeneratorName(name, 'Nest service name');
  const root = joinPathFragments('microservices', name);
  const mikroOrmConfigPath = joinPathFragments(root, 'src/core/persistence/mikro-orm.config.ts');
  const mikroOrmModulePath = joinPathFragments(root, 'src/core/persistence/mikro-orm.module.ts');

  const nestedAppModule = joinPathFragments(root, 'src/app/app.module.ts');
  const appModulePath = tree.exists(nestedAppModule)
    ? nestedAppModule
    : joinPathFragments(root, 'src/app.module.ts');
  if (!tree.exists(appModulePath)) throw new Error(`${appModulePath} is missing`);
  const persistenceImport = appModulePath.endsWith('src/app/app.module.ts')
    ? '../core/persistence/mikro-orm.module'
    : './core/persistence/mikro-orm.module';
  const currentAppModule = tree.read(appModulePath, 'utf8') ?? '';
  const updatedAppModule = appendDecoratorArrayElement(
    ensureNamedImport(currentAppModule, 'PersistenceModule', persistenceImport, appModulePath),
    'Module',
    'imports',
    'PersistenceModule',
    appModulePath
  );

  const mainPath = joinPathFragments(root, 'src/main.ts');
  if (!tree.exists(mainPath)) throw new Error(`${mainPath} is missing`);
  const currentMain = tree.read(mainPath, 'utf8') ?? '';
  let updatedMain = currentMain;
  if (!/\bapp\.useGlobalPipes\s*\(/.test(updatedMain)) {
    updatedMain = ensureNamedImport(updatedMain, 'ValidationPipe', '@nestjs/common', mainPath);
    const listenCount = updatedMain.match(/await\s+app\.listen\b/g)?.length ?? 0;
    if (listenCount !== 1) {
      throw new Error(`Expected one "await app.listen" in ${mainPath}, found ${listenCount}`);
    }
    updatedMain = updatedMain.replace(
      'await app.listen',
      'app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));\n  await app.listen'
    );
  }
  if (!/\bSwaggerModule\.setup\s*\(/.test(currentMain)) {
    const listenCount = updatedMain.match(/await\s+app\.listen\b/g)?.length ?? 0;
    if (listenCount !== 1) {
      throw new Error(`Expected one "await app.listen" in ${mainPath}, found ${listenCount}`);
    }
    updatedMain = updatedMain.replace(
      'await app.listen',
      renderTemplate(libTemplate('nest-service/swagger-main.ts'), { name }).replace(/\n$/, '')
    );
  }

  const project = readProjectConfiguration(tree, name);
  project.targets = project.targets ?? {};
  project.targets.openapi ??= {
    executor: 'nx:run-commands',
    outputs: [`{projectRoot}/openapi.json`],
    options: {
      command: `pnpm nx build ${name} && OPENAPI_GENERATION=true node ${root}/dist/generate-openapi.js`,
    },
  };

  const generateImport = tree.exists(nestedAppModule) ? './app/app.module' : './app.module';
  const generateOpenApiPath = joinPathFragments(root, 'src/generate-openapi.ts');
  const generateOpenApi = renderTemplate(libTemplate('nest-service/generate-openapi.ts'), {
    appModuleImport: generateImport,
    name,
  });

  if (!tree.exists(mikroOrmConfigPath)) {
    tree.write(mikroOrmConfigPath, renderTemplate(libTemplate('nest-service/mikro-orm.config.ts')));
  }
  if (!tree.exists(mikroOrmModulePath)) {
    tree.write(mikroOrmModulePath, renderTemplate(libTemplate('nest-service/mikro-orm.module.ts')));
  }
  tree.write(appModulePath, updatedAppModule);
  if (updatedMain !== currentMain) tree.write(mainPath, updatedMain);
  if (!tree.exists(generateOpenApiPath)) tree.write(generateOpenApiPath, generateOpenApi);
  updateProjectConfiguration(tree, name, project);

  return addDependenciesToPackageJson(
    tree,
    {
      '@mikro-orm/core': '^7.0.0',
      '@mikro-orm/postgresql': '^7.0.0',
      '@mikro-orm/nestjs': '^7.0.0',
      '@mikro-orm/decorators': '^7.0.0',
      '@mikro-orm/migrations': '^7.0.0',
      '@nestjs/swagger': '^12.0.0',
      'reflect-metadata': '^0.2.0',
    },
    {
      '@nestjs/testing': '^11.0.0',
      '@types/supertest': '^6.0.0',
      supertest: '^7.0.0',
    }
  );
}
