import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { backendSnippet, exportFromNestIndex } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify } from '../../../lib/names.js';
import type { NestEntityGeneratorSchema } from './schema.js';

export default async function nestEntityGenerator(tree: Tree, schema: NestEntityGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const domainRoot = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'domain');
  const path = joinPathFragments(domainRoot, `${schema.name}.ts`);
  const specPath = joinPathFragments(domainRoot, `${schema.name}.spec.ts`);
  assertFileDoesNotExist(tree, path);
  assertFileDoesNotExist(tree, specPath);
  const entity = classify(schema.name);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), domainRoot, {
    name: schema.name,
    className: entity,
    tmpl: '',
  });
  exportFromNestIndex(
    tree,
    schema.service,
    schema.module,
    backendSnippet('index-export-class.ts', { className: entity, from: `domain/${schema.name}` })
  );
  await formatFiles(tree);
}
