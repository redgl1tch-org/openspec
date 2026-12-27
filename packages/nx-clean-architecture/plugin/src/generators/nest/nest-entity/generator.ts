import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { backendSnippet, exportFromNestIndex } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify } from '../../../lib/names.js';
import { generatorTemplate, renderTemplate } from '../../../lib/render-template.js';
import type { NestEntityGeneratorSchema } from './schema.js';

export default async function nestEntityGenerator(tree: Tree, schema: NestEntityGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const domainRoot = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'domain');
  const path = joinPathFragments(domainRoot, `${schema.name}.ts`);
  const specPath = joinPathFragments(domainRoot, `${schema.name}.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const entity = classify(schema.name);
  tree.write(path, renderTemplate(generatorTemplate(import.meta.url, 'entity.ts'), { className: entity }));
  tree.write(
    specPath,
    renderTemplate(generatorTemplate(import.meta.url, 'entity.spec.template.ts'), {
      className: entity,
      name: schema.name,
    })
  );
  exportFromNestIndex(
    tree,
    schema.service,
    schema.module,
    backendSnippet('index-export-class.ts', { className: entity, from: `domain/${schema.name}` })
  );
  await formatFiles(tree);
}
