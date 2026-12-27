import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'vitest';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { assertProjectDoesNotExist, pinAngularCompatibleVitest } from './project.ts';
import { applyAngularApplicationRepairs, applyAngularLocalize } from '../generators/angular/angular-application/angular-application.ts';
import angularApplicationGenerator from '../generators/angular/angular-application/generator.ts';
import { applyNestServiceRepairs } from '../generators/nest/nest-service/nest-service.ts';
import nestServiceGenerator from '../generators/nest/nest-service/generator.ts';
import { applyUiLibraryRepairs } from '../generators/ui-library/ui-library.ts';
import { writeApiClientProject } from '../generators/api-client/api-client.ts';
import { writeDocsProject } from '../generators/docs/docs.ts';
import docsGenerator from '../generators/docs/generator.ts';

test('pinAngularCompatibleVitest rewrites vitest 5 to the Angular 22 range', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('package.json', JSON.stringify({ devDependencies: { vitest: '^5.0.0' } }));
  pinAngularCompatibleVitest(tree);
  assert.equal(JSON.parse(tree.read('package.json', 'utf8') ?? '{}').devDependencies.vitest, '^4.0.8');
});

test('assertProjectDoesNotExist throws when the project root exists', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('apps/portal/project.json', '{}\n');
  assert.throws(() => assertProjectDoesNotExist(tree, 'apps/portal'), /already exists/);
});

test('applyAngularApplicationRepairs writes typecheck, proxy and Playwright files', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write(
    'apps/portal/project.json',
    JSON.stringify({
      name: 'portal',
      root: 'apps/portal',
      targets: { serve: { options: {} } },
    })
  );
  tree.write('apps/portal/tsconfig.app.json', '{ "compilerOptions": {} }\n');
  applyAngularApplicationRepairs(tree, {
    name: 'portal',
    port: 4300,
    apiOrigin: 'http://localhost:3000',
  });
  assert.equal(tree.exists('apps/portal/tsconfig.typecheck.json'), true);
  assert.match(tree.read('apps/portal/proxy.conf.mjs', 'utf8') ?? '', /text\/html/);
  assert.match(tree.read('apps/portal/proxy.e2e.conf.mjs', 'utf8') ?? '', /text\/html/);
  assert.match(tree.read('apps/portal/playwright.config.ts', 'utf8') ?? '', /workers:\s*1/);
  const project = JSON.parse(tree.read('apps/portal/project.json', 'utf8') ?? '{}');
  assert.match(JSON.stringify(project.targets.typecheck), /tsconfig\.typecheck\.json/);
});

test('applyAngularApplicationRepairs preserves existing targets and generated files', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write(
    'apps/portal/project.json',
    JSON.stringify({
      name: 'portal',
      root: 'apps/portal',
      targets: {
        typecheck: { executor: 'custom:check', options: { command: 'custom typecheck' } },
        serve: { executor: 'custom:serve', options: { port: 4400, proxyConfig: 'custom-proxy.mjs', watch: true } },
        'serve-e2e': { executor: 'custom:e2e', options: { command: 'custom e2e' } },
      },
    })
  );
  tree.write('apps/portal/proxy.conf.mjs', 'export default { custom: true };\n');
  tree.write('apps/portal/playwright.config.ts', 'export default { custom: true };\n');

  applyAngularApplicationRepairs(tree, {
    name: 'portal',
    port: 4300,
    apiOrigin: 'http://localhost:3000',
  });

  const project = JSON.parse(tree.read('apps/portal/project.json', 'utf8') ?? '{}');
  assert.deepEqual(project.targets.typecheck, {
    executor: 'custom:check',
    options: { command: 'custom typecheck' },
  });
  assert.deepEqual(project.targets.serve, {
    executor: 'custom:serve',
    options: { port: 4400, proxyConfig: 'custom-proxy.mjs', watch: true },
  });
  assert.deepEqual(project.targets['serve-e2e'], {
    executor: 'custom:e2e',
    options: { command: 'custom e2e' },
  });
  assert.equal(tree.read('apps/portal/proxy.conf.mjs', 'utf8'), 'export default { custom: true };\n');
  assert.equal(tree.read('apps/portal/playwright.config.ts', 'utf8'), 'export default { custom: true };\n');
});

test('applyAngularLocalize adds polyfill, Vitest setup and the localize dependency', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('package.json', '{ "name": "smoke" }\n');
  tree.write(
    'apps/portal/project.json',
    JSON.stringify({
      name: 'portal',
      root: 'apps/portal',
      targets: {
        build: { options: { polyfills: [] } },
        test: { options: {} },
      },
    })
  );
  applyAngularLocalize(tree, 'portal');
  const pkg = JSON.parse(tree.read('package.json', 'utf8') ?? '{}');
  assert.equal(pkg.dependencies['@angular/localize'], '^22.0.0');
  const project = JSON.parse(tree.read('apps/portal/project.json', 'utf8') ?? '{}');
  assert.equal(project.targets.build.options.polyfills.includes('@angular/localize/init'), true);
  assert.match(tree.read('apps/portal/src/test-setup.ts', 'utf8') ?? '', /@angular\/localize\/init/);
  assert.equal(project.targets.test.options.setupFiles.includes('apps/portal/src/test-setup.ts'), true);
});

test('angular-application throws when the app already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('apps/portal/project.json', '{ "name": "portal", "root": "apps/portal" }\n');
  await assert.rejects(
    () => angularApplicationGenerator(tree, { name: 'portal', scope: 'customers' }),
    /already exists/
  );
});

test('applyNestServiceRepairs writes MikroORM, OpenAPI and Swagger wiring', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('microservices/customers/project.json', JSON.stringify({ name: 'customers', root: 'microservices/customers', targets: {} }));
  tree.write('microservices/customers/src/main.ts', 'async function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  await app.listen(3000);\n}\n');
  tree.write('microservices/customers/src/app/app.module.ts', 'import { Module } from \'@nestjs/common\';\n@Module({})\nexport class AppModule {}\n');
  tree.write('package.json', '{ "name": "smoke" }\n');
  applyNestServiceRepairs(tree, 'customers');
  const mikroOrmConfig = tree.read('microservices/customers/src/core/persistence/mikro-orm.config.ts', 'utf8') ?? '';
  assert.match(mikroOrmConfig, /forRootAsync|DATABASE_URL|ReflectMetadataProvider/);
  assert.match(mikroOrmConfig, /@mikro-orm\/decorators\/legacy/);
  assert.match(tree.read('microservices/customers/src/main.ts', 'utf8') ?? '', /SwaggerModule\.setup\('docs'/);
  assert.match(tree.read('microservices/customers/src/main.ts', 'utf8') ?? '', /NODE_ENV/);
  assert.match(tree.read('microservices/customers/src/main.ts', 'utf8') ?? '', /ValidationPipe/);
  assert.match(tree.read('microservices/customers/src/main.ts', 'utf8') ?? '', /app\.useGlobalPipes/);
  const project = JSON.parse(tree.read('microservices/customers/project.json', 'utf8') ?? '{}');
  assert.equal(Boolean(project.targets.openapi), true);
  const pkg = JSON.parse(tree.read('package.json', 'utf8') ?? '{}');
  assert.equal(pkg.dependencies['@mikro-orm/decorators'], '^7.0.0');
  assert.equal(pkg.dependencies['@mikro-orm/decorators/legacy'], undefined);
  assert.equal(pkg.dependencies['@nestjs/swagger'], '^12.0.0');
  assert.equal(pkg.dependencies['reflect-metadata'], '^0.2.0');
  assert.equal(pkg.devDependencies['@nestjs/testing'], '^11.0.0');
  assert.equal(pkg.devDependencies.supertest, '^7.0.0');
  assert.equal(pkg.devDependencies['@types/supertest'], '^6.0.0');
});

test('applyNestServiceRepairs preserves existing OpenAPI target and generated files', () => {
  const tree = createTreeWithEmptyWorkspace();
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

  const project = JSON.parse(tree.read('microservices/customers/project.json', 'utf8') ?? '{}');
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
  const appModule = tree.read('microservices/customers/src/app.module.ts', 'utf8') ?? '';
  assert.equal((appModule.match(/PersistenceModule/g) ?? []).length, 2);
});

test('nest-service throws when the service already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('microservices/customers/project.json', '{ "name": "customers", "root": "microservices/customers" }\n');
  await assert.rejects(
    () => nestServiceGenerator(tree, { name: 'customers', scope: 'customers' }),
    /already exists/
  );
});

test('applyUiLibraryRepairs points Storybook outDir outside src and removes the stub', () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('packages/frontend/ui/.storybook/tsconfig.json', '{ "compilerOptions": { "outDir": "./src" } }\n');
  tree.write('packages/frontend/ui/src/lib/ui/ui.component.ts', 'export class UiComponent {}\n');
  tree.write('packages/frontend/ui/package.json', '{ "name": "@org/ui" }\n');
  applyUiLibraryRepairs(tree);
  assert.match(tree.read('packages/frontend/ui/.storybook/tsconfig.json', 'utf8') ?? '', /dist\/out-tsc\/ui-storybook/);
  assert.equal(tree.exists('packages/frontend/ui/src/lib/ui/ui.component.ts'), false);
  assert.match(tree.read('packages/frontend/ui/package.json', 'utf8') ?? '', /"tslib"/);
});

test('writeApiClientProject creates ng-openapi wiring without generated sources', () => {
  const tree = createTreeWithEmptyWorkspace();
  writeApiClientProject(tree, 'customers');
  assert.equal(tree.exists('packages/frontend/api-clients/customers/project.json'), true);
  assert.match(tree.read('packages/frontend/api-clients/customers/ng-openapi.mjs', 'utf8') ?? '', /clientName/);
  assert.equal(tree.exists('packages/frontend/api-clients/customers/src/generated/index.ts'), false);
});

test('writeDocsProject writes zensical nav as a list', () => {
  const tree = createTreeWithEmptyWorkspace();
  writeDocsProject(tree);
  assert.match(tree.read('docs/zensical.toml', 'utf8') ?? '', /docs_dir = "content"/);
  assert.match(tree.read('docs/zensical.toml', 'utf8') ?? '', /nav = \[/);
  assert.doesNotMatch(tree.read('docs/zensical.toml', 'utf8') ?? '', /\[project\.nav\]/);
  assert.equal(tree.exists('docs/content/index.md'), true);
  assert.equal(tree.exists('docs/content/workspace/index.md'), true);
});

test('docs generator fails when docs already exists', async () => {
  const tree = createTreeWithEmptyWorkspace();
  tree.write('docs/project.json', '{ "name": "docs", "root": "docs" }\n');
  await assert.rejects(() => docsGenerator(tree, {}), /already exists/);
});

test('plugin generators load under Node native TypeScript stripping', () => {
  const repo = join(fileURLToPath(new URL('.', import.meta.url)), '../../../../..');
  const plugin = join(repo, 'packages/nx-clean-architecture/plugin');
  const register = join(repo, 'node_modules/nx/dist/src/plugins/js/utils/register.js');
  for (const name of [
    'angular-application',
    'nest-service',
    'design-system',
    'ui-library',
    'shared-library',
    'api-client',
    'docs',
    'angular-module',
    'angular-errors',
    'angular-model',
    'angular-repository',
    'angular-command',
    'angular-query',
    'angular-mapper',
    'angular-http-repository',
    'angular-facade',
    'angular-page',
    'angular-feature',
    'angular-environment',
    'angular-ui-component',
    'nest-module',
    'nest-entity',
    'nest-value-object',
    'nest-errors',
    'nest-repository',
    'nest-command',
    'nest-query',
    'nest-controller',
    'nest-feature',
    'nest-local-dev',
    'nest-health',
    'nest-orm-entity',
    'nest-mapper',
    'nest-mikro-orm-repository',
    'nest-event',
    'nest-event-publisher',
    'nest-event-consumer',
  ]) {
    const group = name.startsWith('angular-') ? 'angular' : name.startsWith('nest-') ? 'nest' : undefined;
    const generator = pathToFileURL(join(plugin, 'src/generators', ...(group ? [group] : []), name, 'generator.ts')).href;
    const result = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import { createRequire } from 'node:module';
createRequire(${JSON.stringify(pathToFileURL(join(repo, 'package.json')).href)})(${JSON.stringify(register)}).ensureNodeNextEsmResolverRegistered();
await import(${JSON.stringify(generator)});`,
      ],
      { cwd: repo, encoding: 'utf8' }
    );
    assert.equal(result.status, 0, `${name}\n${result.stderr}\n${result.stdout}`);
  }
});
