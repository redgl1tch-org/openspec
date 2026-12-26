import type { EntityManager } from '@mikro-orm/postgresql';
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
  constructor(private readonly em: EntityManager) {
    super();
  }

  async findById(id: string): Promise<Result<<%= entity %>, <%= errorType %>>> {
    try {
      const record = await this.em.findOne(<%= entity %>OrmEntity, { id });
      if (!record) {
        return { ok: false, error: { code: 'not-found' } };
      }
      return { ok: true, value: toDomain(record) };
    } catch {
      return { ok: false, error: { code: 'unexpected' } };
    }
  }

  async save(entity: <%= entity %>): Promise<Result<<%= entity %>, <%= errorType %>>> {
    try {
      await this.em.persist(toPersistence(entity)).flush();
      return { ok: true, value: entity };
    } catch {
      return { ok: false, error: { code: 'unexpected' } };
    }
  }
}
