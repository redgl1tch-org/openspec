import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertAppExists, assertModuleExists, assertUiLibrariesExist, moduleRoot } from '../shared/frontend.js';
import { addAppRoute } from '../shared/frontend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { camel, classify } from '../../../lib/names.js';
import type { AngularPageGeneratorSchema } from './schema.js';

export default async function angularPageGenerator(tree: Tree, schema: AngularPageGeneratorSchema) {
  assertAppExists(tree, schema.app);
  assertUiLibrariesExist(tree);
  const dir = joinPathFragments('apps', schema.app, 'src/app/pages', schema.name);
  const specPath = joinPathFragments(dir, `${schema.name}.page.spec.ts`);
  assertFileDoesNotExist(tree, joinPathFragments(dir, `${schema.name}.page.ts`));
  assertFileDoesNotExist(tree, specPath);
  if (schema.module) {
    assertModuleExists(tree, schema.app, schema.module);
    const facade = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/state', `${schema.module}.facade.ts`);
    if (!tree.exists(facade)) {
      throw new Error(`${facade} is missing. Run angular-facade.`);
    }
  }
  const page = `${classify(schema.name)}Page`;
  generateFiles(tree, joinPathFragments(__dirname, 'files'), dir, {
    name: schema.name,
    moduleName: schema.module ?? '',
    moduleCamel: schema.module ? camel(schema.module) : '',
    facadeClass: schema.module ? `${classify(schema.module)}Facade` : '',
    pageClass: page,
    pageTitle: classify(schema.name),
    tmpl: '',
  });
  addAppRoute(tree, schema.app, schema.name, schema.module);
  await formatFiles(tree);
}
