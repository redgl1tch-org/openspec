import { formatFiles, joinPathFragments } from '@nx/devkit';
import type { Tree } from '@nx/devkit';
import { assertNestModuleExists, nestModuleRoot } from '../../lib/backend.js';
import { addModuleImportItem, addModuleProvider, ensureModuleImport } from '../../lib/backend-wiring.js';
import { assertFileDoesNotExist, resolveResultImport } from '../../lib/frontend.js';
import { classify, moduleErrorType, unimplemented } from '../../lib/names.js';
import type { NestMikroOrmRepositoryGeneratorSchema } from './schema.js';

export default async function nestMikroOrmRepositoryGenerator(
  tree: Tree,
  schema: NestMikroOrmRepositoryGeneratorSchema
) {
  assertNestModuleExists(tree, schema.service, schema.module);
  const root = nestModuleRoot(schema.service, schema.module);
  for (const required of [
    joinPathFragments(root, 'domain', `${schema.name}.repository.ts`),
    joinPathFragments(root, 'domain', `${schema.module}.errors.ts`),
    joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.orm-entity.ts`),
    joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mapper.ts`),
  ]) {
    if (!tree.exists(required)) {
      throw new Error(`${required} is missing`);
    }
  }
  const resultImport = resolveResultImport(tree);
  const path = joinPathFragments(root, 'infrastructure/persistence', `${schema.name}.mikro-orm-repository.ts`);
  assertFileDoesNotExist(tree, path);
  const entity = classify(schema.name);
  tree.write(
    path,
    `import { EntityManager } from '@mikro-orm/postgresql';
import type { Result } from '${resultImport}';
import { ${entity} } from '../../domain/${schema.name}';
import { ${entity}Repository } from '../../domain/${schema.name}.repository';
import type { ${moduleErrorType(schema.module)} } from '../../domain/${schema.module}.errors';
import { ${entity}OrmEntity } from './${schema.name}.orm-entity';
import { toDomain, toPersistence } from './${schema.name}.mapper';

void ${entity}OrmEntity;
void toDomain;
void toPersistence;

export class ${entity}MikroOrmRepository extends ${entity}Repository {
  constructor(private readonly em: EntityManager) {}

  async findById(_id: string): Promise<Result<${entity}, ${moduleErrorType(schema.module)}>> {
    ${unimplemented(`${entity}MikroOrmRepository.findById`)}
  }

  async save(_entity: ${entity}): Promise<Result<${entity}, ${moduleErrorType(schema.module)}>> {
    ${unimplemented(`${entity}MikroOrmRepository.save`)}
  }
}
`
  );
  ensureModuleImport(tree, schema.service, schema.module, `import { MikroOrmModule } from '@mikro-orm/nestjs';`);
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    `import { ${entity}Repository } from './domain/${schema.name}.repository';`
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    `import { ${entity}OrmEntity } from './infrastructure/persistence/${schema.name}.orm-entity';`
  );
  ensureModuleImport(
    tree,
    schema.service,
    schema.module,
    `import { ${entity}MikroOrmRepository } from './infrastructure/persistence/${schema.name}.mikro-orm-repository';`
  );
  addModuleImportItem(tree, schema.service, schema.module, `MikroOrmModule.forFeature([${entity}OrmEntity])`);
  addModuleProvider(
    tree,
    schema.service,
    schema.module,
    `{ provide: ${entity}Repository, useClass: ${entity}MikroOrmRepository }`
  );
  await formatFiles(tree);
}
