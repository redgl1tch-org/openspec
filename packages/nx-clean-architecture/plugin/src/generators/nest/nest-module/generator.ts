import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertServiceExists, nestModuleRoot } from '../shared/backend.js';
import { registerNestModule, writeNestModuleShell } from '../shared/backend-wiring.js';
import { assertFileDoesNotExist } from '../../../lib/guards.js';
import type { NestModuleGeneratorSchema } from './schema.js';

export default async function nestModuleGenerator(tree: Tree, schema: NestModuleGeneratorSchema) {
  assertServiceExists(tree, schema.service);
  const root = nestModuleRoot(schema.service, schema.name);
  assertFileDoesNotExist(tree, joinPathFragments(root, `${schema.name}.module.ts`));
  assertFileDoesNotExist(tree, joinPathFragments(root, 'index.ts'));
  writeNestModuleShell(tree, schema.service, schema.name);
  registerNestModule(tree, schema.service, schema.name);
  await formatFiles(tree);
}
