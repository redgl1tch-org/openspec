import { beforeEach, describe, expect, it, vi } from 'vitest';
import { <%= useCase %>Command } from './<%= name %>.cmd';
import { <%= entityClass %> } from '../../domain/<%= repository %>';
import type { <%= repositoryClass %> } from '../../domain/<%= repository %>.repository';

describe('<%= useCase %>Command', () => {
  const findById = vi.fn<<%= repositoryClass %>['findById']>();
  const save = vi.fn<<%= repositoryClass %>['save']>();
  const repository: <%= repositoryClass %> = { findById, save };
  const command = new <%= useCase %>Command(repository);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('saves the input entity and returns the repository result', async () => {
    const entity = <%= entityClass %>.create('entity-1');
    const result = { ok: true, value: entity } as const;
    save.mockResolvedValue(result);

    await expect(command.exec({ entity })).resolves.toEqual(result);
    expect(save).toHaveBeenCalledWith(entity);
  });

  it('returns repository errors', async () => {
    const entity = <%= entityClass %>.create('entity-1');
    const result = { ok: false, error: { code: 'unexpected' } } as const;
    save.mockResolvedValue(result);

    await expect(command.exec({ entity })).resolves.toEqual(result);
  });
});
