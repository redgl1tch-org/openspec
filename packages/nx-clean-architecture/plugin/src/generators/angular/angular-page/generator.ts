import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertAppExists,
  assertFileDoesNotExist,
  assertModuleExists,
  assertUiLibrariesExist,
  moduleRoot,
} from '../shared/frontend.js';
import { addAppRoute, assertAppRouteAvailable } from '../shared/frontend-wiring.js';
import { camel, classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularPageGeneratorSchema } from './schema.js';

export default async function angularPageGenerator(tree: Tree, schema: AngularPageGeneratorSchema) {
  assertAppExists(tree, schema.app);
  assertUiLibrariesExist(tree);
  const dir = joinPathFragments('apps', schema.app, 'src/app/pages', schema.name);
  const specPath = joinPathFragments(dir, `${schema.name}.page.spec.ts`);
  const htmlPath = joinPathFragments(dir, `${schema.name}.page.html`);
  const stylePath = joinPathFragments(dir, `${schema.name}.page.scss`);
  assertFileDoesNotExist(tree, joinPathFragments(dir, `${schema.name}.page.ts`));
  assertFileDoesNotExist(tree, specPath);
  assertFileDoesNotExist(tree, htmlPath);
  assertFileDoesNotExist(tree, stylePath);
  if (schema.module) {
    assertModuleExists(tree, schema.app, schema.module);
    const facade = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/state', `${schema.module}.facade.ts`);
    if (!tree.exists(facade)) {
      throw new Error(`${facade} is missing. Run angular-facade.`);
    }
  }
  assertAppRouteAvailable(tree, schema.app, schema.name);
  const page = `${classify(schema.name)}Page`;
  tree.write(
    joinPathFragments(dir, `${schema.name}.page.ts`),
    renderTemplate(generatorTemplate(import.meta.url, 'page.ts'), {
      moduleName: schema.module ?? '',
      moduleCamel: schema.module ? camel(schema.module) : '',
      facadeClass: schema.module ? `${classify(schema.module)}Facade` : '',
      name: schema.name,
      pageClass: page,
    })
  );
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'page.spec.template.ts'), {
      name: schema.name,
      pageClass: page,
    })
  );
  tree.write(
    htmlPath,
    renderTemplate(generatorTemplate(import.meta.url, 'page.html'), { pageTitle: classify(schema.name) })
  );
  tree.write(stylePath, renderTemplate(generatorTemplate(import.meta.url, 'page.scss')));
  addAppRoute(tree, schema.app, schema.name, schema.module);
  await formatFiles(tree);
}
