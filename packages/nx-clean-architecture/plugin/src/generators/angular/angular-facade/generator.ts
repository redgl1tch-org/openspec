import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../shared/frontend.js';
import {
  addProvider,
  ensureProvideImport,
  exportFromIndex,
  frontendSnippet,
  listUseCases,
  renderFacade,
} from '../shared/frontend-wiring.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularFacadeGeneratorSchema } from './schema.js';

export default async function angularFacadeGenerator(tree: Tree, schema: AngularFacadeGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const path = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/state', `${schema.module}.facade.ts`);
  const specPath = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/state', `${schema.module}.facade.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const facade = `${classify(schema.module)}Facade`;
  tree.write(path, renderFacade(schema.module, listUseCases(tree, schema.app, schema.module)));
  tree.write(specPath, renderTemplate(generatorTemplate(import.meta.url, 'facade.spec.template.ts'), { facade, moduleName: schema.module }));
  ensureProvideImport(
    tree,
    schema.app,
    schema.module,
    frontendSnippet('named-import.ts', { symbol: facade, from: `./infrastructure/state/${schema.module}.facade` })
  );
  addProvider(tree, schema.app, schema.module, facade);
  exportFromIndex(
    tree,
    schema.app,
    schema.module,
    frontendSnippet('index-export-facade.ts', { facade, moduleName: schema.module })
  );
  await formatFiles(tree);
}
