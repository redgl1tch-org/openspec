import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify, unimplemented } from '../../lib/names.js';
import type { NestMapperGeneratorSchema } from './schema.js';

export default async function nestMapperGenerator(tree: Tree, schema: NestMapperGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  for (const required of [
    joinPathFragments(root, 'domain', `${schema.name}.ts`),
    joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.orm-entity.ts`),
  ]) {
    if (!tree.exists(required)) {
      throw new Error(`${required} is missing`);
    }
  }
  const path = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mapper.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(
    path,
    `import { ${entity} } from '../../domain/${schema.name}';
import { ${entity}OrmEntity } from './${schema.name}.orm-entity';

export function toDomain(_entity: ${entity}OrmEntity): ${entity} {
  ${unimplemented('toDomain')}
}

export function toPersistence(_entity: ${entity}): ${entity}OrmEntity {
  ${unimplemented('toPersistence')}
}
`
  );
  await formatFiles(tree);
}
