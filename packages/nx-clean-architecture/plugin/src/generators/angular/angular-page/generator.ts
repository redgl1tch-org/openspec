import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertAppExists,
  assertFileDoesNotExist,
  assertModuleExists,
  assertUiLibrariesExist,
  moduleRoot,
} from '../../../lib/frontend.js';
import { addAppRoute } from '../../../lib/frontend-wiring.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularPageGeneratorSchema } from './schema.js';

export default async function angularPageGenerator(tree: Tree, schema: AngularPageGeneratorSchema) {
  assertAppExists(tree, schema.app);
  assertUiLibrariesExist(tree);
  const dir = joinPathFragments('apps', schema.app, 'src/app/pages', schema.name);
  assertFileDoesNotExist(tree, joinPathFragments(dir, `${schema.name}.page.ts`));
  if (schema.module) {
    assertModuleExists(tree, schema.app, schema.module);
    const facade = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/state', `${schema.module}.facade.ts`);
    if (!tree.exists(facade)) {
      throw new Error(`${facade} is missing. Run angular-facade.`);
    }
  }
  const page = `${classify(schema.name)}Page`;
  tree.write(
    joinPathFragments(dir, `${schema.name}.page.ts`),
    renderTemplate(generatorTemplate(import.meta.url, 'page.ts'), {
      moduleName: schema.module ?? '',
      facadeClass: schema.module ? `${classify(schema.module)}Facade` : '',
      name: schema.name,
      pageClass: page,
    })
  );
  tree.write(
    joinPathFragments(dir, `${schema.name}.page.html`),
    renderTemplate(generatorTemplate(import.meta.url, 'page.html'), { pageTitle: classify(schema.name) })
  );
  tree.write(joinPathFragments(dir, `${schema.name}.page.scss`), renderTemplate(generatorTemplate(import.meta.url, 'page.scss')));
  addAppRoute(tree, schema.app, schema.name, schema.module);
  await formatFiles(tree);
}
