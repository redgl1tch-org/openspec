import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  assertUiLibrariesExist,
  moduleRoot,
} from '../shared/frontend.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularUiComponentGeneratorSchema } from './schema.js';

export default async function angularUiComponentGenerator(
  tree: Tree,
  schema: AngularUiComponentGeneratorSchema
) {
  assertModuleExists(tree, schema.app, schema.module);
  assertUiLibrariesExist(tree);
  const dir = joinPathFragments(moduleRoot(schema.app, schema.module), 'infrastructure/ui', schema.name);
  const path = joinPathFragments(dir, `${schema.name}.component.ts`);
  const specPath = joinPathFragments(dir, `${schema.name}.component.spec.ts`);
  const htmlPath = joinPathFragments(dir, `${schema.name}.component.html`);
  const stylePath = joinPathFragments(dir, `${schema.name}.component.scss`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  assertFileDoesNotExist(tree, htmlPath);
  assertFileDoesNotExist(tree, stylePath);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'component.ts'), {
      name: schema.name,
      componentClass: `${classify(schema.name)}Component`,
    })
  );
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'component.spec.template.ts'), {
      name: schema.name,
      componentClass: `${classify(schema.name)}Component`,
    })
  );
  tree.write(htmlPath, renderTemplate(generatorTemplate(import.meta.url, 'component.html')));
  tree.write(stylePath, renderTemplate(generatorTemplate(import.meta.url, 'component.scss')));
  await formatFiles(tree);
}
