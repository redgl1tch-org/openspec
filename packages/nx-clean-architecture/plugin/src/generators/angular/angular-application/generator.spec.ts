import assert from 'node:assert/strict';
import { test } from 'vitest';
import { applyAngularApplicationRepairs, applyAngularLocalize } from './angular-application.ts';
import angularApplicationGenerator, { apiOrigin } from './generator.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('applyAngularApplicationRepairs writes typecheck, proxy and Playwright files', () => {
  const tree = createWorkspace();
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
  assert.match(readTreeFile(tree, 'apps/portal/proxy.conf.mjs'), /text\/html/);
  assert.match(readTreeFile(tree, 'apps/portal/proxy.e2e.conf.mjs'), /text\/html/);
  assert.match(readTreeFile(tree, 'apps/portal/playwright.config.ts'), /workers:\s*1/);
  const project = JSON.parse(readTreeFile(tree, 'apps/portal/project.json') || '{}');
  assert.match(JSON.stringify(project.targets.typecheck), /tsconfig\.typecheck\.json/);
});

test('applyAngularApplicationRepairs preserves existing targets and generated files', () => {
  const tree = createWorkspace();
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

  const project = JSON.parse(readTreeFile(tree, 'apps/portal/project.json') || '{}');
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
  const tree = createWorkspace();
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
  const pkg = JSON.parse(readTreeFile(tree, 'package.json') || '{}');
  assert.equal(pkg.dependencies['@angular/localize'], '^22.0.0');
  const project = JSON.parse(readTreeFile(tree, 'apps/portal/project.json') || '{}');
  assert.equal(project.targets.build.options.polyfills.includes('@angular/localize/init'), true);
  assert.match(readTreeFile(tree, 'apps/portal/src/test-setup.ts'), /@angular\/localize\/init/);
  assert.equal(project.targets.test.options.setupFiles.includes('apps/portal/src/test-setup.ts'), true);
});

test('applyAngularLocalize aligns @angular/localize with the workspace Angular major', () => {
  const tree = createWorkspace();
  tree.write('package.json', JSON.stringify({ dependencies: { '@angular/core': '^21.0.0' } }));
  tree.write(
    'apps/portal/project.json',
    JSON.stringify({ name: 'portal', root: 'apps/portal', targets: {} })
  );
  applyAngularLocalize(tree, 'portal');
  const pkg = JSON.parse(readTreeFile(tree, 'package.json') || '{}');
  assert.equal(pkg.dependencies['@angular/localize'], '^21.0.0');
});

test('apiOrigin resolves the port from the generated <service>-service project config', () => {
  const tree = createWorkspace();
  tree.write(
    'microservices/customers/project.json',
    JSON.stringify({
      name: 'customers-service',
      root: 'microservices/customers',
      targets: { serve: { options: { port: 3100 } } },
    })
  );
  assert.equal(apiOrigin(tree, 'customers'), 'http://localhost:3100');
  assert.throws(() => apiOrigin(tree, 'missing'), /Backend project missing does not exist/);
  assert.equal(apiOrigin(tree), 'http://localhost:3000');
});

test('angular-application throws when the app already exists', async () => {
  const tree = createWorkspace();
  tree.write('apps/portal/project.json', '{ "name": "portal", "root": "apps/portal" }\n');
  await assert.rejects(
    () => angularApplicationGenerator(tree, { name: 'portal', scope: 'customers' }),
    /already exists/
  );
});
