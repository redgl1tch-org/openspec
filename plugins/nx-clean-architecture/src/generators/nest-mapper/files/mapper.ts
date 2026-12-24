import { <%= entity %> } from '../../domain/<%= name %>';
import { <%= entity %>OrmEntity } from './<%= name %>.orm-entity';

export function toDomain(_entity: <%= entity %>OrmEntity): <%= entity %> {
  throw new Error('toDomain is not implemented');
}

export function toPersistence(_entity: <%= entity %>): <%= entity %>OrmEntity {
  throw new Error('toPersistence is not implemented');
}
