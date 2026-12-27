import assert from 'node:assert/strict';
import { test } from 'vitest';
import angularUiComponentGenerator from './generator.ts';
import { seedAngularModule, seedUiLibraries } from '../../../../tests/helpers/angular.ts';
import { createWorkspace, readTreeFile } from '../../../../tests/helpers/workspace.ts';

test('angular-ui-component writes input/output OnPush files', async () => {
  const tree = createWorkspace();
  seedUiLibraries(tree);
  await seedAngularModule(tree);
  await angularUiComponentGenerator(tree, { name: 'customer-form', module: 'customers', app: 'portal' });
  const source = readTreeFile(
    tree,
    'apps/portal/src/app/modules/customers/infrastructure/ui/customer-form/customer-form.component.ts'
  );
  assert.match(source, /ChangeDetectionStrategy.OnPush/);
  assert.match(source, /input\(/);
});
