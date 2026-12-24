import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../../lib/backend.js';
import { backendSnippet, exportFromNestIndex } from '../../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/frontend.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestValueObjectGeneratorSchema } from './schema.js';

export default async function nestValueObjectGenerator(tree: Tree, schema: NestValueObjectGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const path = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'domain', `${schema.name}.vo.ts`);
  assertFileDoesNotExist(tree, path);
  const valueObject = classify(schema.name);
  tree.write(path, renderTemplate(generatorTemplate(import.meta.url, 'value-object.ts'), { className: valueObject }));
  exportFromNestIndex(
    tree,
    schema.service,
    schema.module,
    backendSnippet('index-export-class.ts', { className: valueObject, from: `domain/${schema.name}.vo` })
  );
  await formatFiles(tree);
}
