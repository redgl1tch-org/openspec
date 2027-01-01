#!/usr/bin/env node
const { readFileSync } = require('node:fs');
const { join, dirname } = require('node:path');
const { createTreeWithEmptyWorkspace } = require('@nx/devkit/testing');

const pluginRoot = join(__dirname, '..');
const generators = JSON.parse(readFileSync(join(pluginRoot, 'generators.json'), 'utf8')).generators;

const moduleCache = new Map();

function loadCommonJs(filePath) {
  if (moduleCache.has(filePath)) return moduleCache.get(filePath).exports;
  const source = readFileSync(filePath, 'utf8').replace(/import\.meta\.url/g, `require('node:url').pathToFileURL(${JSON.stringify(filePath)}).href`);
  const module = { exports: {}, id: filePath, filename: filePath, loaded: false };
  moduleCache.set(filePath, module);
  const localRequire = id => {
    if (id.startsWith('.') || id.startsWith('/')) {
      const base = id.startsWith('/') ? id : join(dirname(filePath), id);
      const candidates = [base, `${base}.js`, `${base}.cjs`, `${base}.json`, join(base, 'index.js')];
      for (const candidate of candidates) {
        try {
          if (require('node:fs').statSync(candidate).isFile()) {
            return candidate.endsWith('.json') ? JSON.parse(readFileSync(candidate, 'utf8')) : loadCommonJs(candidate);
          }
        } catch {}
      }
      throw new Error(`Cannot resolve ${id} from ${filePath}`);
    }
    return require(id);
  };
  const fn = new Function('require', 'module', 'exports', '__filename', '__dirname', source);
  fn(localRequire, module, module.exports, filePath, dirname(filePath));
  module.loaded = true;
  return module.exports;
}

function readStdin() {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => (data += chunk));
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

async function seedBase(tree, generatorId, options) {
  const app = options.app || 'portal';
  const service = options.service || options.name || 'customers';
  const module = options.module || 'customers';
  const entity = options.entity || 'customer';
  const repository = options.repository || entity;
  const client = options.client || 'customers';

  const creators = new Set(['angular-application', 'nest-service', 'shared-library', 'api-client', 'design-system', 'ui-library', 'docs']);

  if (!creators.has(generatorId) && options.app) {
    tree.write(`apps/${app}/project.json`, `{ "name": "${app}", "root": "apps/${app}" }\n`);
    tree.write(`apps/${app}/src/app/app.routes.ts`, 'export const appRoutes = []\n');
    if (options.module) {
      const angularModuleFactory = loadCommonJs(join(pluginRoot, 'dist/generators/angular/angular-module/generator.js')).default;
      await angularModuleFactory(tree, { name: module, app });
    }
    if (generatorId === 'angular-command' && options.module) {
      const angularErrorsFactory = loadCommonJs(join(pluginRoot, 'dist/generators/angular/angular-errors/generator.js')).default;
      await angularErrorsFactory(tree, { module, app });
      if (options.repository) {
        tree.write(`apps/${app}/src/app/modules/${module}/domain/${repository}.repository.ts`, `export interface ${repository[0].toUpperCase()}${repository.slice(1)}Repository {}\n`);
      }
    }
    if (generatorId === 'angular-ui-component') {
      tree.write('packages/frontend/design-system/project.json', '{ "name": "design-system" }\n');
      tree.write('packages/frontend/ui/project.json', '{ "name": "ui" }\n');
    }
  }

  if (!creators.has(generatorId) && options.service) {
    tree.write(`microservices/${service}/project.json`, `{ "name": "${service}", "root": "microservices/${service}" }\n`);
    tree.write(
      `microservices/${service}/src/app.module.ts`,
      `import { Module } from '@nestjs/common';

@Module({
  imports: [],
})
export class AppModule {}
`
    );
    if (options.module) {
      const nestModuleFactory = loadCommonJs(join(pluginRoot, 'dist/generators/nest/nest-module/generator.js')).default;
      await nestModuleFactory(tree, { name: module, service });
    }
  }

  if (!creators.has(generatorId) && options.client) {
    tree.write(`packages/frontend/api-clients/${client}/project.json`, `{ "name": "${client}-api-client" }\n`);
  }

  tree.write('packages/shared/arch/package.json', '{ "name": "@smoke/arch" }\n');
  tree.write('packages/shared/arch/src/index.ts', 'export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n');
}

async function main() {
  const input = JSON.parse(await readStdin() || '{}');
  const generatorId = input.generator;
  const options = input.options || {};
  const info = generators[generatorId];
  if (!info) throw new Error(`Unknown generator: ${generatorId}`);

  const factoryPath = `${join(pluginRoot, info.factory.replace(/^\.\//, ''))}.js`;
  const factoryModule = loadCommonJs(factoryPath);
  const factory = factoryModule.default || factoryModule;
  if (typeof factory !== 'function') throw new Error(`Generator factory is not callable: ${generatorId}`);

  const tree = createTreeWithEmptyWorkspace();
  await seedBase(tree, generatorId, options);
  const baseline = new Map(tree.listChanges().map(change => [change.path, change.content ? Buffer.from(change.content).toString('utf8') : null]));

  const originalStdoutWrite = process.stdout.write.bind(process.stdout);
  const originalConsole = { log: console.log, info: console.info, warn: console.warn, error: console.error };
  const toStderr = (...args) => process.stderr.write(`${args.map(String).join(' ')}\\n`);
  process.stdout.write = process.stderr.write.bind(process.stderr);
  console.log = toStderr;
  console.info = toStderr;
  console.warn = toStderr;
  try {
    await factory(tree, options);
  } catch (error) {
    throw error;
  } finally {
    process.stdout.write = originalStdoutWrite;
    console.log = originalConsole.log;
    console.info = originalConsole.info;
    console.warn = originalConsole.warn;
    console.error = originalConsole.error;
  }

  const changes = tree.listChanges()
    .filter(change => !baseline.has(change.path) || baseline.get(change.path) !== (change.content ? Buffer.from(change.content).toString('utf8') : null))
    .map(change => ({
      path: change.path,
      type: change.type,
      content: change.content ? Buffer.from(change.content).toString('utf8') : null,
    }));

  const payload = JSON.stringify({ generator: generatorId, changes }, null, 2);
  if (process.env.PREVIEW_OUTPUT) {
    require('node:fs').writeFileSync(process.env.PREVIEW_OUTPUT, payload);
  } else {
    process.stdout.write(payload);
  }
}

main().catch(error => {
  process.stderr.write(`${error?.stack || error}\n`);
  process.exit(1);
});