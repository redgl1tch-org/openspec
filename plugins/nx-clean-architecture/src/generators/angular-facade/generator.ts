import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../../lib/frontend.js';
import { addProvider, ensureProvideImport, exportFromIndex, listUseCases, renderFacade } from '../../lib/frontend-wiring.js';
import { classify } from '../../lib/names.js';
import type { AngularFacadeGeneratorSchema } from './schema.js';

export default async function angularFacadeGenerator(tree: Tree, schema: AngularFacadeGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const path = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/state', `${schema.module}.facade.ts`);
  assertFileDoesNotExist(tree, path);
  const facade = `${classify(schema.module)}Facade`;
  tree.write(path, renderFacade(schema.module, listUseCases(tree, schema.app, schema.module)));
  ensureProvideImport(tree, schema.app, schema.module, `import { ${facade} } from './infrastructure/state/${schema.module}.facade';`);
  addProvider(tree, schema.app, schema.module, facade);
  exportFromIndex(tree, schema.app, schema.module, `export { ${facade} } from './infrastructure/state/${schema.module}.facade';`);
  await formatFiles(tree);
}
