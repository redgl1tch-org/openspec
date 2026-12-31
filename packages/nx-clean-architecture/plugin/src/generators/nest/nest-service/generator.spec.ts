import assert from 'node:assert/strict';
import { test } from 'vitest';
import { applyNestServiceRepairs } from './nest-service.ts';
import nestServiceGenerator from './generator.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('applyNestServiceRepairs writes MikroORM, OpenAPI and Swagger wiring', () => {
  const tree = createWorkspace();
  tree.write('microservices/customers/project.json', JSON.stringify({ name: 'customers', root: 'microservices/customers', targets: {} }));
  tree.write('microservices/customers/src/main.ts', 'async function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  await app.listen(3000);\n}\n');
  tree.write('microservices/customers/src/app/app.module.ts', 'import { Module } from \'@nestjs/common\';\n@Module({})\nexport class AppModule {}\n');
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
  const project = JSON.parse(readTreeFile(tree, 'microservices/customers/project.json') || '{}');
  assert.equal(Boolean(project.targets.openapi), true);
  const pkg = JSON.parse(readTreeFile(tree, 'package.json') || '{}');
  assert.equal(pkg.dependencies['@mikro-orm/decorators'], '^7.0.0');
  assert.equal(pkg.dependencies['@mikro-orm/decorators/legacy'], undefined);
  assert.equal(pkg.dependencies['@nestjs/swagger'], '^12.0.0');
  assert.equal(pkg.dependencies['@nestjs/config'], '^4.0.0');
  assert.equal(pkg.dependencies['nestjs-pino'], '^4.0.0');
  assert.equal(pkg.dependencies['helmet'], '^8.0.0');
  assert.equal(pkg.dependencies['zod'], '^4.0.0');
  assert.equal(pkg.dependencies['reflect-metadata'], '^0.2.0');
  assert.equal(pkg.devDependencies['pino-pretty'], '^13.0.0');
  assert.equal(pkg.devDependencies['@nestjs/testing'], '^11.0.0');
  assert.equal(pkg.devDependencies.supertest, '^7.0.0');
  assert.equal(pkg.devDependencies['@types/supertest'], '^6.0.0');
});

test('applyNestServiceRepairs preserves existing OpenAPI target and generated files', () => {
  const tree = createWorkspace();
  tree.write(
    'microservices/customers/project.json',
    JSON.stringify({
      name: 'customers',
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
});

test('nest-service throws when the service already exists', async () => {
  const tree = createWorkspace();
  tree.write('microservices/customers/project.json', '{ "name": "customers", "root": "microservices/customers" }\n');
  await assert.rejects(
    () => nestServiceGenerator(tree, { name: 'customers', scope: 'customers' }),
    /already exists/
  );
});
