import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { addModuleImportItem, ensureModuleImport } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist } from '../../lib/frontend.js';
import { classify } from '../../lib/names.js';
import type { NestOrmEntityGeneratorSchema } from './schema.js';

export default async function nestOrmEntityGenerator(tree: Tree, schema: NestOrmEntityGeneratorSchema) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  const entityPath = joinPathFragments(root, 'domain', `${schema.name}.ts`);
  if (!tree.exists(entityPath)) {
    throw new Error(`${entityPath} is missing. Run nest-entity.`);
  }
  const path = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.orm-entity.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(
    path,
    `import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity()
export class ${entity}OrmEntity {
  @PrimaryKey()
  id!: string;

  @Property()
  name!: string;
}
`
  );
  const repoPath = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mikro-orm-repository.ts`);
  if (tree.exists(repoPath)) {
    ensureModuleImport(tree, schema.service, schema.module, `import { MikroOrmModule } from '@mikro-orm/nestjs';`);
    ensureModuleImport(
      tree,
      schema.service,
      schema.module,
      `import { ${entity}OrmEntity } from './infrastructure/persistence/${schema.name}.orm-entity';`
    );
    addModuleImportItem(tree, schema.service, schema.module, `MikroOrmModule.forFeature([${entity}OrmEntity])`);
  }
  await formatFiles(tree);
}
