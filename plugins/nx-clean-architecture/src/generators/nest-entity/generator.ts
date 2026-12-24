import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { exportFromNestIndex } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify, unimplemented } from '../../lib/names.js';
import type { NestEntityGeneratorSchema } from './schema.js';

export default async function nestEntityGenerator(tree: Tree, schema: NestEntityGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const path = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'domain', `${schema.name}.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(
    path,
    `export class ${entity} {
  private constructor(readonly id: string) {}

  static create(_id: string): ${entity} {
    ${unimplemented(`${entity}.create`)}
  }
}
`
  );
  exportFromNestIndex(tree, schema.service, schema.module, `export { ${entity} } from './domain/${schema.name}';`);
  await formatFiles(tree);
}
