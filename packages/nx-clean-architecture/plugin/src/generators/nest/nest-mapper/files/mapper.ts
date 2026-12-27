import { <%= entity %> } from '../../domain/<%= name %>';
import { <%= entity %>OrmEntity } from './<%= name %>.orm-entity';

export function toDomain(entity: <%= entity %>OrmEntity): <%= entity %> {
  return <%= entity %>.create(entity.id);
}

export function toPersistence(entity: <%= entity %>): <%= entity %>OrmEntity {
  const ormEntity = new <%= entity %>OrmEntity();
  ormEntity.id = entity.id;
  return ormEntity;
}
