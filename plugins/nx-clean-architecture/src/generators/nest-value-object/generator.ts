import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { exportFromNestIndex } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify, unimplemented } from '../../lib/names.js';
import type { NestValueObjectGeneratorSchema } from './schema.js';

export default async function nestValueObjectGenerator(tree: Tree, schema: NestValueObjectGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const path = joinPathFragments(nestModuleRoot(schema.service, schema.module), 'domain', `${schema.name}.vo.ts`);
  assertFileDoesNotExist(tree, path);
  const valueObject = classify(schema.name);
  tree.write(
    path,
    `export class ${valueObject} {
  private constructor(readonly value: string) {}

  static create(_value: string): ${valueObject} {
    ${unimplemented(`${valueObject}.create`)}
  }
}
`
  );
  exportFromNestIndex(tree, schema.service, schema.module, `export { ${valueObject} } from './domain/${schema.name}.vo';`);
  await formatFiles(tree);
}
