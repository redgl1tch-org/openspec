import { beforeEach, describe, expect, it, vi } from 'vitest';
import { <%= useCase %>Query } from './<%= name %>.qry';
import { <%= entityClass %> } from '../../domain/<%= repository %>';
import type { <%= repositoryClass %> } from '../../domain/<%= repository %>.repository';

describe('<%= useCase %>Query', () => {
  const findById = vi.fn<<%= repositoryClass %>['findById']>();
  const save = vi.fn<<%= repositoryClass %>['save']>();
  const repository: <%= repositoryClass %> = { findById, save };
  const query = new <%= useCase %>Query(repository);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('finds by id and returns the repository result', async () => {
    const entity = <%= entityClass %>.create('entity-1');
    const result = { ok: true, value: entity } as const;
    findById.mockResolvedValue(result);

    await expect(query.exec({ id: 'entity-1' })).resolves.toEqual(result);
    expect(findById).toHaveBeenCalledWith('entity-1');
  });

  it('returns repository errors', async () => {
    const result = { ok: false, error: { code: 'unexpected' } } as const;
    findById.mockResolvedValue(result);

    await expect(query.exec({ id: 'entity-1' })).resolves.toEqual(result);
  });
});
