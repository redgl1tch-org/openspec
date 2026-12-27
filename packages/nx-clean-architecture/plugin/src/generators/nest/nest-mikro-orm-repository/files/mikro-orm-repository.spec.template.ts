import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EntityManager } from '@mikro-orm/postgresql';
import { <%= entity %> } from '../../domain/<%= name %>';
import { <%= entity %>OrmEntity } from './<%= name %>.orm-entity';
import { <%= entity %>MikroOrmRepository } from './<%= name %>.mikro-orm-repository';

describe('<%= entity %>MikroOrmRepository', () => {
  const findOne = vi.fn<
    (entity: typeof <%= entity %>OrmEntity, where: { id: string }) => Promise<<%= entity %>OrmEntity | null>
  >();
  const flush = vi.fn<() => Promise<void>>();
  const persist = vi.fn<(entity: <%= entity %>OrmEntity) => { flush: typeof flush }>();
  const em = { findOne, persist } as unknown as EntityManager;
  const repository = new <%= entity %>MikroOrmRepository(em);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads and maps a record by id', async () => {
    const record = Object.assign(new <%= entity %>OrmEntity(), { id: 'entity-1' });
    findOne.mockResolvedValue(record);

    await expect(repository.findById('entity-1')).resolves.toEqual({
      ok: true,
      value: <%= entity %>.create('entity-1'),
    });
    expect(findOne).toHaveBeenCalledWith(<%= entity %>OrmEntity, { id: 'entity-1' });
  });

  it('returns not-found when no record exists', async () => {
    findOne.mockResolvedValue(null);

    await expect(repository.findById('missing')).resolves.toEqual({
      ok: false,
      error: { code: 'not-found' },
    });
  });

  it('returns unexpected when loading fails', async () => {
    findOne.mockRejectedValue(new Error('database unavailable'));

    await expect(repository.findById('entity-1')).resolves.toEqual({
      ok: false,
      error: { code: 'unexpected' },
    });
  });

  it('inserts a mapped record and returns the domain entity', async () => {
    const entity = <%= entity %>.create('entity-1');
    flush.mockResolvedValue(undefined);
    persist.mockReturnValue({ flush });

    await expect(repository.save(entity)).resolves.toEqual({ ok: true, value: entity });
    expect(persist).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'entity-1' })
    );
    expect(flush).toHaveBeenCalledOnce();
  });

  it('returns unexpected when insertion fails', async () => {
    flush.mockRejectedValue(new Error('database unavailable'));
    persist.mockReturnValue({ flush });

    await expect(repository.save(<%= entity %>.create('entity-1'))).resolves.toEqual({
      ok: false,
      error: { code: 'unexpected' },
    });
  });
});
