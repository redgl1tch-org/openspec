import { formatFiles, generateFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../shared/backend.js';
import { backendSnippet, exportFromNestIndex } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import { classify } from '../../../lib/names.js';
import type { NestValueObjectGeneratorSchema } from './schema.js';

export default async function nestValueObjectGenerator(tree: Tree, schema: NestValueObjectGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const domainRoot = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'domain');
  const path = joinPathFragments(domainRoot, `${schema.name}.vo.ts`);
  const specPath = joinPathFragments(domainRoot, `${schema.name}.vo.spec.ts`);
  assertFileDoesNotExist(tree, specPath);
  const valueObject = classify(schema.name);
  generateFiles(tree, joinPathFragments(__dirname, 'files'), domainRoot, {
    name: schema.name,
    className: valueObject,
    tmpl: '',
  });
  exportFromNestIndex(
    tree,
    schema.service,
    schema.module,
    backendSnippet('index-export-class.ts', { className: valueObject, from: `domain/${schema.name}.vo` })
  );
  await formatFiles(tree);
}
