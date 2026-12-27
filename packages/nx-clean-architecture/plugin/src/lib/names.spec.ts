import assert from 'node:assert/strict';
import { test } from 'vitest';
import { classify, moduleErrorType } from './names.ts';

test('classify turns kebab-case into PascalCase', () => {
  assert.equal(classify('create-customer'), 'CreateCustomer');
  assert.equal(moduleErrorType('customers'), 'CustomersError');
  assert.throws(() => classify('../customers'), /lowercase kebab-case/);
});
