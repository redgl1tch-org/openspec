import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertFileDoesNotExist, assertModuleExists, moduleRoot } from '../shared/frontend.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { AngularMapperGeneratorSchema } from './schema.js';

export default async function angularMapperGenerator(tree: Tree, schema: AngularMapperGeneratorSchema) {
  assertModuleExists(tree, schema.app, schema.module);
  const root = moduleRoot(schema.app, schema.module);
  const modelPath = joinPathFragments(root, 'domain', `${schema.name}.model.ts`);
  if (!tree.exists(modelPath)) {
    throw new Error(`${modelPath} is missing. Run angular-model.`);
  }
  const path = joinPathFragments(root, 'infrastructure/http', `${schema.name}.mapper.ts`);
  const specPath = joinPathFragments(root, 'infrastructure/http', `${schema.name}.mapper.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const model = classify(schema.name);
  tree.write(
    path,
    renderTemplate(generatorTemplate(import.meta.url, 'mapper.ts'), {
      model,
      name: schema.name,
    })
  );
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'mapper.spec.template.ts'), {
      model,
      name: schema.name,
    })
  );
  await formatFiles(tree);
}
