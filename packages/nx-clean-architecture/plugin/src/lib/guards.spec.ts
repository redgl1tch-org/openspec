import assert from 'node:assert/strict';
import { test } from 'vitest';
import { resolveResultImport } from './guards.ts';
import { fixture } from '../../tests/helpers/fixtures.ts';
import { seedResult } from '../../tests/helpers/result.ts';
import { createWorkspace } from '../../tests/helpers/workspace.ts';

test('resolveResultImport prefers packages/shared/arch when it exports Result', () => {
  const tree = createWorkspace();
  seedResult(tree);
  assert.equal(resolveResultImport(tree), fixture.resultPackage);
});

test('resolveResultImport fails when no shared package exports Result', () => {
  const tree = createWorkspace();
  assert.throws(() => resolveResultImport(tree), /Result/);
});
