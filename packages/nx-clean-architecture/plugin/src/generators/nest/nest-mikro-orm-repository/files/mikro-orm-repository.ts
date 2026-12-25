import { EntityManager } from '@mikro-orm/postgresql';
import type { Result } from '<%= resultImport %>';
import { <%= entity %> } from '../../domain/<%= name %>';
import { <%= entity %>Repository } from '../../domain/<%= name %>.repository';
import type { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';
import { <%= entity %>OrmEntity } from './<%= name %>.orm-entity';
import { toDomain, toPersistence } from './<%= name %>.mapper';

void <%= entity %>OrmEntity;
void toDomain;
void toPersistence;

export class <%= entity %>MikroOrmRepository extends <%= entity %>Repository {
  constructor(private readonly em: EntityManager) {}

  async findById(_id: string): Promise<Result<<%= entity %>, <%= errorType %>>> {
    throw new Error('<%= entity %>MikroOrmRepository.findById is not implemented');
  }

  async save(_entity: <%= entity %>): Promise<Result<<%= entity %>, <%= errorType %>>> {
    throw new Error('<%= entity %>MikroOrmRepository.save is not implemented');
  }
}
