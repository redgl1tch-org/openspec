import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularCommandGenerator from '../angular-command/generator.ts';
import angularFacadeGenerator from './generator.ts';
import { seedAngularDomain } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-facade writes readonly status and injects existing use cases', async () => {
  const tree = createWorkspace();
  await seedAngularDomain(tree);
  await angularCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  await angularFacadeGenerator(tree, { module: 'customers', app: 'portal' });
  const source = readTreeFile(tree, 'apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts');
  assert.match(source, /export class CustomersFacade/);
  assert.match(source, /asReadonly\(\)/);
  assert.match(source, /inject\(CreateCustomerCommand\)/);
  assert.match(readTreeFile(tree, 'apps/portal/src/app/modules/customers/index.ts'), /CustomersFacade/);
  assert.match(readTreeFile(tree, 'apps/portal/src/app/modules/customers/provide-customers.ts'), /CustomersFacade/);
});

test('a later command updates an existing facade', async () => {
  const tree = createWorkspace();
  await seedAngularDomain(tree);
  await angularFacadeGenerator(tree, { module: 'customers', app: 'portal' });
  await angularCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  assert.match(
    readTreeFile(tree, 'apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts'),
    /inject\(CreateCustomerCommand\)/
  );
});

test('a later command patches the existing facade without discarding user changes', async () => {
  const tree = createWorkspace();
  await seedAngularDomain(tree);
  await angularCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });
  await angularFacadeGenerator(tree, { module: 'customers', app: 'portal' });
  const facadePath = 'apps/portal/src/app/modules/customers/infrastructure/state/customers.facade.ts';
  const customFacade = readTreeFile(tree, facadePath)
    .replace(
      "throw new Error('CustomersFacade.createCustomer is not implemented');",
      '// implemented by the team'
    )
    .replace(
      "readonly status = this.statusState.asReadonly();",
      "readonly status = this.statusState.asReadonly();\n  readonly customState = signal('custom');"
    );
  tree.write(facadePath, customFacade);

  await angularCommandGenerator(tree, {
    name: 'archive-customer',
    module: 'customers',
    app: 'portal',
    repository: 'customer',
  });

  const source = readTreeFile(tree, facadePath);
  assert.match(source, /\/\/ implemented by the team/);
  assert.match(source, /readonly customState = signal\('custom'\)/);
  assert.match(source, /inject\(CreateCustomerCommand\)/);
  assert.match(source, /inject\(ArchiveCustomerCommand\)/);
  assert.match(source, /async archiveCustomer\(\): Promise<void>/);
});
