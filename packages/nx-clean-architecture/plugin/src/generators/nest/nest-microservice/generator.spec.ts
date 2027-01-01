import assert from 'node:assert/strict';
import { test } from 'vitest';
import { applyNestServiceRepairs } from './nest-microservice.ts';
import nestServiceGenerator from './generator.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('applyNestServiceRepairs writes MikroORM, OpenAPI, webpack and Swagger wiring', () => {
  const tree = createWorkspace();
  tree.write(
    'microservices/customers/project.json',
    JSON.stringify({ name: 'customers-service', root: 'microservices/customers', targets: {} })
  );
  tree.write(
    'microservices/customers/package.json',
    JSON.stringify({ name: '@smoke/customers-service', dependencies: { '@nestjs/core': '^12.0.0' } })
  );
  tree.write(
    'microservices/customers/webpack.config.js',
    `const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');

module.exports = {
  plugins: [
    new NxAppWebpackPlugin({
      target: 'node',
      main: './src/main.ts',
      tsConfig: './tsconfig.app.json',
    }),
  ],
};
`
  );
  tree.write(
    'microservices/customers/src/main.ts',
    'async function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  await app.listen(3000);\n}\n'
  );
  tree.write(
    'microservices/customers/src/app/app.module.ts',
    "import { Module } from '@nestjs/common';\n@Module({})\nexport class AppModule {}\n"
  );
  tree.write('package.json', '{ "name": "smoke" }\n');
  applyNestServiceRepairs(tree, 'customers');

  const mikroOrmConfig = readTreeFile(tree, 'microservices/customers/src/core/persistence/mikro-orm.config.ts');
  assert.match(mikroOrmConfig, /forRootAsync|DATABASE_URL|ReflectMetadataProvider/);
  assert.match(mikroOrmConfig, /@mikro-orm\/decorators\/legacy/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/main.ts'), /SwaggerModule\.setup\('docs'/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/main.ts'), /NODE_ENV/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/main.ts'), /ValidationPipe/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/main.ts'), /app\.useGlobalPipes/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/main.ts'), /bufferLogs/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/main.ts'), /enableShutdownHooks/);
  assert.match(readTreeFile(tree, 'microservices/customers/src/main.ts'), /useLogger/);
  assert.equal(tree.exists('microservices/customers/src/core/config/env.validation.ts'), true);
  const webpackConfig = readTreeFile(tree, 'microservices/customers/webpack.config.js');
  assert.match(webpackConfig, /additionalEntryPoints/);
  assert.match(webpackConfig, /entryName: 'generate-openapi'/);
  assert.match(webpackConfig, /entryPath: '\.\/src\/generate-openapi\.ts'/);
  const project = JSON.parse(readTreeFile(tree, 'microservices/customers/project.json') || '{}');
  assert.equal(Boolean(project.targets.openapi), true);
  assert.match(project.targets.openapi.options.command, /pnpm nx build customers-service/);
  const pkg = JSON.parse(readTreeFile(tree, 'package.json') || '{}');
  const servicePkg = JSON.parse(readTreeFile(tree, 'microservices/customers/package.json') || '{}');
  assert.equal(pkg.dependencies['@mikro-orm/decorators'], '^7.0.0');
  assert.equal(pkg.dependencies['@mikro-orm/decorators/legacy'], undefined);
  assert.equal(pkg.dependencies['@nestjs/swagger'], '^12.0.0');
  assert.equal(pkg.dependencies['@nestjs/config'], '^12.0.0');
  assert.equal(pkg.dependencies['@nestjs/terminus'], '^12.0.0');
  assert.equal(pkg.dependencies['class-validator'], '^0.15.1');
  assert.equal(pkg.dependencies['class-transformer'], '^0.5.1');
  assert.equal(pkg.dependencies['nestjs-pino'], '^5.0.0');
  assert.equal(pkg.dependencies['helmet'], '^8.0.0');
  assert.equal(pkg.dependencies['zod'], '^4.0.0');
  assert.equal(pkg.dependencies['reflect-metadata'], '^0.2.0');
  assert.equal(pkg.devDependencies['pino-pretty'], '^13.0.0');
  assert.equal(pkg.devDependencies['@nestjs/testing'], '^12.0.0');
  assert.equal(pkg.devDependencies.supertest, '^7.0.0');
  assert.equal(pkg.devDependencies['@types/supertest'], '^6.0.0');
  assert.equal(servicePkg.dependencies['class-validator'], '^0.15.1');
  assert.equal(servicePkg.dependencies['@nestjs/config'], '^12.0.0');
  assert.equal(servicePkg.devDependencies['@nestjs/testing'], '^12.0.0');
});

test('applyNestServiceRepairs aligns package ranges with a Nest 11 workspace', () => {
  const tree = createWorkspace();
  tree.write(
    'microservices/customers/project.json',
    JSON.stringify({ name: 'customers-service', root: 'microservices/customers', targets: {} })
  );
  tree.write(
    'microservices/customers/package.json',
    JSON.stringify({ name: '@smoke/customers-service', dependencies: { '@nestjs/core': '^11.0.0' } })
  );
  tree.write(
    'microservices/customers/src/main.ts',
    'async function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  await app.listen(3000);\n}\n'
  );
  tree.write(
    'microservices/customers/src/app/app.module.ts',
    "import { Module } from '@nestjs/common';\n@Module({})\nexport class AppModule {}\n"
  );
  tree.write('package.json', '{ "name": "smoke" }\n');
  applyNestServiceRepairs(tree, 'customers');

  const pkg = JSON.parse(readTreeFile(tree, 'package.json') || '{}');
  assert.equal(pkg.dependencies['@nestjs/config'], '^4.0.0');
  assert.equal(pkg.dependencies['@nestjs/swagger'], '^11.0.0');
  assert.equal(pkg.dependencies['@nestjs/terminus'], '^11.0.0');
  assert.equal(pkg.dependencies['nestjs-pino'], '^4.0.0');
  assert.equal(pkg.devDependencies['@nestjs/testing'], '^11.0.0');
});

test('applyNestServiceRepairs supports dashed service names', () => {
  const tree = createWorkspace();
  tree.write(
    'microservices/customer-orders/project.json',
    JSON.stringify({ name: 'customer-orders-service', root: 'microservices/customer-orders', targets: {} })
  );
  tree.write(
    'microservices/customer-orders/src/main.ts',
    'async function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  await app.listen(3000);\n}\n'
  );
  tree.write(
    'microservices/customer-orders/src/app/app.module.ts',
    "import { Module } from '@nestjs/common';\n@Module({})\nexport class AppModule {}\n"
  );
  tree.write('package.json', '{ "name": "smoke" }\n');
  applyNestServiceRepairs(tree, 'customer-orders');

  const project = JSON.parse(readTreeFile(tree, 'microservices/customer-orders/project.json') || '{}');
  assert.match(project.targets.openapi.options.command, /pnpm nx build customer-orders-service/);
  assert.match(readTreeFile(tree, 'microservices/customer-orders/src/app/app.module.ts'), /PersistenceModule/);
});

test('applyNestServiceRepairs preserves existing OpenAPI target and generated files', () => {
  const tree = createWorkspace();
  tree.write(
    'microservices/customers/project.json',
    JSON.stringify({
      name: 'customers-service',
      root: 'microservices/customers',
      targets: { openapi: { executor: 'custom:openapi', options: { command: 'custom command' } } },
    })
  );
  tree.write('microservices/customers/src/main.ts', 'async function bootstrap() {\n  await app.listen(3000);\n}\n');
  tree.write(
    'microservices/customers/src/app.module.ts',
    `import { Module } from '@nestjs/common';

@Module({
  imports: [],
})
export class AppModule {}
`
  );
  tree.write('microservices/customers/src/core/persistence/mikro-orm.config.ts', 'export const customConfig = true;\n');
  tree.write('microservices/customers/src/generate-openapi.ts', 'export const customOpenApi = true;\n');
  tree.write('package.json', '{ "name": "smoke" }\n');

  applyNestServiceRepairs(tree, 'customers');

  const project = JSON.parse(readTreeFile(tree, 'microservices/customers/project.json') || '{}');
  assert.deepEqual(project.targets.openapi, {
    executor: 'custom:openapi',
    options: { command: 'custom command' },
  });
  assert.equal(
    tree.read('microservices/customers/src/core/persistence/mikro-orm.config.ts', 'utf8'),
    'export const customConfig = true;\n'
  );
  assert.equal(
    tree.read('microservices/customers/src/generate-openapi.ts', 'utf8'),
    'export const customOpenApi = true;\n'
  );
  const appModule = readTreeFile(tree, 'microservices/customers/src/app.module.ts');
  assert.equal((appModule.match(/PersistenceModule/g) ?? []).length, 2);
  assert.match(appModule, /from '\.\/core\/persistence\/mikro-orm\.module'/);
});

test('nest-microservice throws when the service already exists', async () => {
  const tree = createWorkspace();
  tree.write(
    'microservices/customers/project.json',
    '{ "name": "customers-service", "root": "microservices/customers" }\n'
  );
  await assert.rejects(
    () => nestServiceGenerator(tree, { name: 'customers', scope: 'customers' }),
    /already exists/
  );
});
