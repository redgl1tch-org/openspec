import assert from 'node:assert/strict';
import { test } from 'vitest';
import nestCommandGenerator from '../nest-command/generator.ts';
import nestQueryGenerator from '../nest-query/generator.ts';
import nestControllerGenerator from './generator.ts';
import { seedNestDomain } from '../../../../tests/helpers/nest.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('nest-controller requires the use case and failure mapper', async () => {
  const tree = createWorkspace();
  await seedNestDomain(tree);
  await assert.rejects(
    () =>
      nestControllerGenerator(tree, {
        name: 'create-customer',
        module: 'customers',
        service: 'customers',
        useCase: 'create-customer',
      }),
    /create-customer|failure/
  );
});

test('nest-controller writes ApiTags, DTOs and registers the controller', async () => {
  const tree = createWorkspace();
  await seedNestDomain(tree);
  await nestCommandGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  await nestControllerGenerator(tree, {
    name: 'create-customer',
    module: 'customers',
    service: 'customers',
    useCase: 'create-customer',
  });
  const controller = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/infrastructure/http/create-customer/create-customer.controller.ts'
  );
  assert.match(controller, /@ApiTags\('customers'\)/);
  assert.match(controller, /from '\.\.\/\.\.\/\.\.\/application\/create-customer\/create-customer\.cmd'/);
  assert.match(controller, /@Post\(\)/);
  assert.match(controller, /exec\(\{ id: body\.id \}\)/);
  assert.match(controller, /mapCustomersFailure/);
  const controllerSpec = readTreeFile(
    tree,
    'microservices/customers/src/modules/customers/infrastructure/http/create-customer/create-customer.controller.spec.ts'
  );
  assert.match(controllerSpec, /from 'supertest'/);
  assert.match(controllerSpec, /\.post\('\/customers'\)/);
  assert.match(controllerSpec, /maps use-case errors to HTTP 500/);
  assert.match(
    readTreeFile(
      tree,
      'microservices/customers/src/modules/customers/infrastructure/http/create-customer/create-customer.dto.ts'
    ),
    /CreateCustomerRequestDto[\s\S]*id!: string/
  );
  assert.match(readTreeFile(tree, 'microservices/customers/src/modules/customers/customers.module.ts'), /CreateCustomerController/);
});

test('nest-controller generates a GET endpoint for query inputs', async () => {
  const tree = createWorkspace();
  await seedNestDomain(tree);
  await nestQueryGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    service: 'customers',
    repository: 'customer',
  });
  await nestControllerGenerator(tree, {
    name: 'get-customer-by-id',
    module: 'customers',
    service: 'customers',
    useCase: 'get-customer-by-id',
  });

  const root = 'microservices/customers/src/modules/customers/infrastructure/http/get-customer-by-id';
  const controller = readTreeFile(tree, `${root}/get-customer-by-id.controller.ts`);
  assert.match(controller, /@Get\(':id'\)/);
  assert.match(controller, /exec\(\{ id \}\)/);
  const spec = readTreeFile(tree, `${root}/get-customer-by-id.controller.spec.ts`);
  assert.match(spec, /\.get\(`\/customers\/\$\{id\}`\)/);
  assert.match(spec, /toHaveBeenCalledWith\(\{ id \}\)/);
  assert.match(spec, /maps missing entities to HTTP 404/);
});
