import {
  joinPathFragments,
  readProjectConfiguration,
  updateProjectConfiguration,
} from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { libTemplate, renderTemplate } from '../../../lib/render-template.js';
import { assertGeneratorName } from '../../../lib/names.js';
import { addDependenciesToProject, nestPackageRange } from '../../../lib/dependencies.js';
import { nestProjectName } from '../../../lib/project.js';
import {
  appendDecoratorArrayElement,
  ensureCallArgumentArrayProperty,
  ensureNamedImport,
} from '../../../lib/typescript-edits.js';

export function applyNestServiceRepairs(tree: Tree, name: string) {
  assertGeneratorName(name, 'Nest service name');
  const root = joinPathFragments('microservices', name);
  const mikroOrmConfigPath = joinPathFragments(root, 'src/core/persistence/mikro-orm.config.ts');
  const mikroOrmModulePath = joinPathFragments(root, 'src/core/persistence/mikro-orm.module.ts');
  const configValidationPath = joinPathFragments(root, 'src/core/config/env.validation.ts');

  const nestedAppModule = joinPathFragments(root, 'src/app/app.module.ts');
  const appModulePath = tree.exists(nestedAppModule)
    ? nestedAppModule
    : joinPathFragments(root, 'src/app.module.ts');
  if (!tree.exists(appModulePath)) throw new Error(`${appModulePath} is missing`);
  const persistenceImport = appModulePath.endsWith('src/app/app.module.ts')
    ? '../core/persistence/mikro-orm.module'
    : './core/persistence/mikro-orm.module';
  const configImport = appModulePath.endsWith('src/app/app.module.ts')
    ? '../core/config/env.validation'
    : './core/config/env.validation';
  const currentAppModule = tree.read(appModulePath, 'utf8') ?? '';
  let updatedAppModule = currentAppModule;
  updatedAppModule = appendDecoratorArrayElement(
    ensureNamedImport(updatedAppModule, 'PersistenceModule', persistenceImport, appModulePath),
    'Module',
    'imports',
    'PersistenceModule',
    appModulePath
  );
  updatedAppModule = appendDecoratorArrayElement(
    ensureNamedImport(updatedAppModule, 'ConfigModule', '@nestjs/config', appModulePath),
    'Module',
    'imports',
    'ConfigModule.forRoot({ isGlobal: true, validationSchema: envValidationSchema })',
    appModulePath
  );
  updatedAppModule = ensureNamedImport(updatedAppModule, 'envValidationSchema', configImport, appModulePath);
  updatedAppModule = appendDecoratorArrayElement(
    ensureNamedImport(updatedAppModule, 'LoggerModule', 'nestjs-pino', appModulePath),
    'Module',
    'imports',
    "LoggerModule.forRoot({ pinoHttp: { level: process.env.LOG_LEVEL ?? 'info', redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers[\"set-cookie\"]'], autoLogging: process.env.NODE_ENV === 'test' ? false : { ignore: (req) => req.url?.startsWith('/health') ?? false }, transport: process.env.NODE_ENV === 'production' ? undefined : { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:standard' } } } })",
    appModulePath
  );

  const mainPath = joinPathFragments(root, 'src/main.ts');
  if (!tree.exists(mainPath)) throw new Error(`${mainPath} is missing`);
  const currentMain = tree.read(mainPath, 'utf8') ?? '';
  let updatedMain = currentMain;
  if (!/\bbufferLogs\b/.test(updatedMain)) {
    updatedMain = updatedMain.replace('NestFactory.create(AppModule)', 'NestFactory.create(AppModule, { bufferLogs: true })');
  }
  if (!/\bapp\.useGlobalPipes\s*\(/.test(updatedMain)) {
    updatedMain = ensureNamedImport(updatedMain, 'ValidationPipe', '@nestjs/common', mainPath);
    const listenCount = updatedMain.match(/await\s+app\.listen\b/g)?.length ?? 0;
    if (listenCount !== 1) {
      throw new Error(`Expected one "await app.listen" in ${mainPath}, found ${listenCount}`);
    }
    updatedMain = updatedMain.replace(
      'await app.listen',
      'app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));\n  await app.listen'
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
  if (!/\bapp\.enableShutdownHooks\s*\(/.test(updatedMain)) {
    const listenCount = updatedMain.match(/await\s+app\.listen\b/g)?.length ?? 0;
    if (listenCount !== 1) {
      throw new Error(`Expected one "await app.listen" in ${mainPath}, found ${listenCount}`);
    }
    updatedMain = ensureNamedImport(updatedMain, 'Logger', 'nestjs-pino', mainPath);
    if (!/from ['"]helmet['"]/.test(updatedMain)) {
      const firstStatement = updatedMain.indexOf('import ');
      const importLine = "import helmet from 'helmet';\n";
      updatedMain = firstStatement >= 0
        ? `${updatedMain.slice(0, firstStatement)}${importLine}${updatedMain.slice(firstStatement)}`
        : `${importLine}${updatedMain}`;
    }
    updatedMain = updatedMain.replace(
      'await app.listen',
      "app.enableShutdownHooks();\n  app.use(helmet());\n  app.useLogger(app.get(Logger));\n  await app.listen"
    );
  }

  const projectName = nestProjectName(name);
  const project = readProjectConfiguration(tree, projectName);
  project.targets = project.targets ?? {};
  project.targets.openapi ??= {
    executor: 'nx:run-commands',
    outputs: [`{projectRoot}/openapi.json`],
    options: {
      command: `pnpm nx build ${projectName} && OPENAPI_GENERATION=true node ${root}/dist/generate-openapi.js`,
    },
  };

  const webpackConfigPath = joinPathFragments(root, 'webpack.config.js');
  if (tree.exists(webpackConfigPath)) {
    const currentWebpackConfig = tree.read(webpackConfigPath, 'utf8') ?? '';
    const updatedWebpackConfig = ensureCallArgumentArrayProperty(
      currentWebpackConfig,
      'NxAppWebpackPlugin',
      'additionalEntryPoints',
      "{ entryName: 'generate-openapi', entryPath: './src/generate-openapi.ts' }",
      webpackConfigPath
    );
    if (updatedWebpackConfig !== currentWebpackConfig) {
      tree.write(webpackConfigPath, updatedWebpackConfig);
    }
  }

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
  if (!tree.exists(configValidationPath)) {
    tree.write(configValidationPath, renderTemplate(libTemplate('nest-service/env.validation.ts')));
  }
  tree.write(appModulePath, updatedAppModule);
  if (updatedMain !== currentMain) tree.write(mainPath, updatedMain);
  if (!tree.exists(generateOpenApiPath)) tree.write(generateOpenApiPath, generateOpenApi);
  updateProjectConfiguration(tree, projectName, project);

  return addDependenciesToProject(
    tree,
    root,
    {
      '@mikro-orm/core': '^7.0.0',
      '@mikro-orm/postgresql': '^7.0.0',
      '@mikro-orm/nestjs': '^7.0.0',
      '@mikro-orm/decorators': '^7.0.0',
      '@mikro-orm/migrations': '^7.0.0',
      '@nestjs/config': nestPackageRange(tree, '@nestjs/config', root),
      '@nestjs/swagger': nestPackageRange(tree, '@nestjs/swagger', root),
      '@nestjs/terminus': nestPackageRange(tree, '@nestjs/terminus', root),
      'class-transformer': '^0.5.1',
      'class-validator': '^0.15.1',
      'helmet': '^8.0.0',
      'nestjs-pino': nestPackageRange(tree, 'nestjs-pino', root),
      'pino': '^9.0.0',
      'reflect-metadata': '^0.2.0',
      'zod': '^4.0.0',
    },
    {
      '@nestjs/testing': nestPackageRange(tree, '@nestjs/testing', root),
      '@types/supertest': '^6.0.0',
      'pino-pretty': '^13.0.0',
      supertest: '^7.0.0',
    }
  );
}
