import assert from 'node:assert/strict';
import { test } from 'vitest';
import { writeApiClientProject } from './api-client.ts';
import apiClientGenerator from './generator.ts';
import { createWorkspace, readTreeFile } from '../../../tests/helpers/workspace.ts';

test('writeApiClientProject creates ng-openapi wiring without generated sources', () => {
  const tree = createWorkspace();
  tree.write('package.json', '{ "name": "smoke" }\n');
  tree.write('tsconfig.json', '{ "files": [], "references": [] }\n');
  tree.write('pnpm-workspace.yaml', "packages:\n  - 'packages/*'\n  - 'apps/*'\n");
  writeApiClientProject(tree, 'customers');

  assert.equal(tree.exists('packages/frontend/api-clients/customers/project.json'), true);
  assert.equal(tree.exists('packages/frontend/api-clients/customers/src/generated/index.ts'), false);
  const ngOpenApi = readTreeFile(tree, 'packages/frontend/api-clients/customers/ng-openapi.mjs');
  assert.match(ngOpenApi, /clientName: 'customers'/);
  assert.match(ngOpenApi, /input: '\.\.\/\.\.\/\.\.\/\.\.\/microservices\/customers\/openapi\.json'/);
  assert.match(ngOpenApi, /output: '\.\/src\/generated'/);
  assert.match(ngOpenApi, /enumStyle: 'union'/);

  const project = JSON.parse(readTreeFile(tree, 'packages/frontend/api-clients/customers/project.json'));
  assert.equal(project.name, 'customers-api-client');
  assert.equal(
    project.targets.typecheck.options.command,
    'pnpm exec tsc -p packages/frontend/api-clients/customers/tsconfig.json --noEmit'
  );
  assert.deepEqual(project.targets.generate.dependsOn, ['customers-service:openapi']);

  const packageJson = JSON.parse(readTreeFile(tree, 'packages/frontend/api-clients/customers/package.json'));
  assert.equal(packageJson.name, 'customers-api-client');
  assert.equal(packageJson.private, true);
  assert.equal(packageJson.type, 'module');
  assert.deepEqual(packageJson.exports['.'], './src/index.ts');
  assert.equal(packageJson.peerDependencies['@angular/core'], '^22.0.0');

  const tsconfig = JSON.parse(readTreeFile(tree, 'packages/frontend/api-clients/customers/tsconfig.json'));
  assert.equal(tsconfig.extends, '../../../../tsconfig.base.json');
  assert.equal(tsconfig.compilerOptions.noEmit, true);
  assert.deepEqual(tsconfig.include, ['src/**/*.ts']);

  const eslint = readTreeFile(tree, 'packages/frontend/api-clients/customers/eslint.config.mjs');
  assert.match(eslint, /from '\.\.\/\.\.\/\.\.\/\.\.\/eslint\.config\.mjs'/);
  assert.match(eslint, /ignores: \['src\/generated\/\*\*'\]/);
  assert.equal(tree.exists('packages/frontend/api-clients/customers/eslint.generated.mjs'), false);

  const rootPackage = JSON.parse(readTreeFile(tree, 'package.json'));
  assert.equal(rootPackage.dependencies['customers-api-client'], 'workspace:*');
  const rootTsconfig = JSON.parse(readTreeFile(tree, 'tsconfig.json'));
  assert.deepEqual(rootTsconfig.references, [{ path: './packages/frontend/api-clients/customers' }]);
  const baseTsconfig = JSON.parse(readTreeFile(tree, 'tsconfig.base.json'));
  assert.deepEqual(baseTsconfig.compilerOptions.paths['customers-api-client'], [
    'packages/frontend/api-clients/customers/src/index.ts',
  ]);
  const workspace = readTreeFile(tree, 'pnpm-workspace.yaml');
  assert.match(workspace, /- 'packages\/frontend\/api-clients\/\*'/);
});

test('api-client generator formats the package and returns an install task', async () => {
  const tree = createWorkspace();
  tree.write('package.json', '{ "name": "smoke" }\n');
  const task = await apiClientGenerator(tree, { name: 'customer-orders' });
  assert.equal(typeof task, 'function');
  assert.match(
    readTreeFile(tree, 'packages/frontend/api-clients/customer-orders/package.json'),
    /"name": "customer-orders-api-client"/
  );
});
