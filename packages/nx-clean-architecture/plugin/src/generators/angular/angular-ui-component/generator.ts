import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import {
  assertFileDoesNotExist,
  assertModuleExists,
  assertUiLibrariesExist,
  moduleRoot,
} from '../../../lib/frontend.js';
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
  assertFileDoesNotExist(tree, path);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'component.ts'), {
      name: schema.name,
      componentClass: `${classify(schema.name)}Component`,
    })
  );
  tree.write(
    joinPathFragments(dir, `${schema.name}.component.html`),
    renderTemplate(generatorTemplate(import.meta.url, 'component.html'))
  );
  tree.write(
    joinPathFragments(dir, `${schema.name}.component.scss`),
    renderTemplate(generatorTemplate(import.meta.url, 'component.scss'))
  );
  await formatFiles(tree);
}
