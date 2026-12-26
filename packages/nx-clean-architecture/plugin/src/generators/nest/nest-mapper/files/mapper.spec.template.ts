import { describe, expect, it } from 'vitest';
import { <%= entity %> } from '../../domain/<%= name %>';
import { <%= entity %>OrmEntity } from './<%= name %>.orm-entity';
import { toDomain, toPersistence } from './<%= name %>.mapper';

describe('<%= entity %> persistence mapper', () => {
  it('maps ORM records to domain entities', () => {
    const record = Object.assign(new <%= entity %>OrmEntity(), { id: 'entity-1' });

    expect(toDomain(record)).toEqual(<%= entity %>.create('entity-1'));
  });

  it('maps domain entities to ORM records', () => {
    const entity = <%= entity %>.create('entity-1');
    const record = toPersistence(entity);

    expect(record).toBeInstanceOf(<%= entity %>OrmEntity);
    expect(record.id).toBe('entity-1');
  });
});
