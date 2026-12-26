import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { backendSnippet, exportFromNestIndex } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestValueObjectGeneratorSchema } from './schema.js';

export default async function nestValueObjectGenerator(tree: Tree, schema: NestValueObjectGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const domainRoot = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'domain');
  const path = joinPathFragments(domainRoot, `${schema.name}.vo.ts`);
  const specPath = joinPathFragments(domainRoot, `${schema.name}.vo.spec.ts`);
  assertFileDoesNotExist(tree, specPath);
  const valueObject = classify(schema.name);
  tree.write(path, renderTemplate(generatorTemplate(import.meta.url, 'value-object.ts'), { className: valueObject }));
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'value-object.spec.ts'), { className: valueObject })
  );
  exportFromNestIndex(
    tree,
    schema.service,
    schema.module,
    backendSnippet('index-export-class.ts', { className: valueObject, from: `domain/${schema.name}.vo` })
  );
  await formatFiles(tree);
}
