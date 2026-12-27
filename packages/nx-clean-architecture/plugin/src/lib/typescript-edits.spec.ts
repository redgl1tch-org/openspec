import assert from 'node:assert/strict';
import { test } from 'vitest';
import {
  appendDecoratorArrayElement,
  appendVariableArrayElement,
  arrayHasStringProperty,
  ensureNamedImport,
} from './typescript-edits.ts';

test('ensureNamedImport merges symbols and is idempotent', () => {
  const source = `import { Module } from '@nestjs/common';

@Module({})
export class AppModule {}
`;
  const once = ensureNamedImport(source, 'PersistenceModule', './persistence.module', 'app.module.ts');
  const twice = ensureNamedImport(once, 'PersistenceModule', './persistence.module', 'app.module.ts');

  assert.equal(once, twice);
  assert.match(once, /import \{ Module \} from '@nestjs\/common';/);
  assert.match(once, /import \{ PersistenceModule \} from '\.\/persistence\.module';/);
});

test('ensureNamedImport does not add a runtime symbol to a type-only import', () => {
  const source = `import type { Customer } from './customer';
export type CustomerId = Customer['id'];
`;
  const updated = ensureNamedImport(source, 'Customer', './customer', 'customer.ts');

  assert.match(updated, /import type \{ Customer \} from '\.\/customer';/);
  assert.match(updated, /import \{ Customer \} from '\.\/customer';/);
});

test('ensureNamedImport upgrades a type-only specifier when a runtime symbol is needed', () => {
  const source = `import { type Customer } from './customer';
export type CustomerId = Customer['id'];
`;
  const updated = ensureNamedImport(source, 'Customer', './customer', 'customer.ts');

  assert.match(updated, /import \{ Customer \} from '\.\/customer';/);
});

test('appendDecoratorArrayElement adds a missing property and is idempotent', () => {
  const source = `import { Module } from '@nestjs/common';

@Module({})
export class CustomersModule {}
`;
  const once = appendDecoratorArrayElement(source, 'Module', 'imports', 'CustomersModule', 'customers.module.ts');
  const twice = appendDecoratorArrayElement(once, 'Module', 'imports', 'CustomersModule', 'customers.module.ts');

  assert.equal(once, twice);
  assert.match(once, /imports: \[CustomersModule\]/);
});

test('appendDecoratorArrayElement adds to an existing array without dropping entries', () => {
  const source = `@Module({
  imports: [ExistingModule],
  providers: [],
})
export class CustomersModule {}
`;
  const updated = appendDecoratorArrayElement(source, 'Module', 'imports', 'CustomersModule', 'customers.module.ts');

  assert.match(updated, /imports: \[ExistingModule,\s*CustomersModule\]/);
  assert.match(updated, /providers: \[\]/);
});

test('appendVariableArrayElement preserves routes and detects an existing path', () => {
  const source = `export const appRoutes = [
  { path: 'home', component: HomePage },
];
`;
  const updated = appendVariableArrayElement(
    source,
    'appRoutes',
    `{ path: 'customers', loadComponent: () => import('./customers.page').then(m => m.CustomersPage) }`,
    'app.routes.ts'
  );

  assert.equal(arrayHasStringProperty(updated, 'appRoutes', 'path', 'home', 'app.routes.ts'), true);
  assert.equal(arrayHasStringProperty(updated, 'appRoutes', 'path', 'customers', 'app.routes.ts'), true);
  assert.match(updated, /path: 'home'/);
  assert.match(updated, /path: 'customers'/);
});

test('AST updates fail safely when the source has syntax errors', () => {
  assert.throws(
    () => ensureNamedImport('import { from ;', 'Customer', './customer', 'broken.ts'),
    /Cannot safely update broken\.ts/
  );
});
