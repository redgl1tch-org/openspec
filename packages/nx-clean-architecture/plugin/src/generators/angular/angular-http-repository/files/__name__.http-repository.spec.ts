import type { Result } from '<%= resultImport %>';
import { <%= model %> } from '../../domain/<%= name %>.model';
import { <%= errorType %> } from '../../domain/<%= moduleName %>.errors';
import { <%= model %>HttpRepository } from './<%= name %>.http-repository';

describe('<%= model %>HttpRepository', () => {
  it('loads and maps a record by id', async () => {
    const api = { findById: async (_id: string) => ({ id: 'entity-1' }) };
    const repository = new <%= model %>HttpRepository(api as any);

    await expect(repository.findById('entity-1')).resolves.toEqual({
      ok: true,
      value: { id: 'entity-1' },
    } as Result<<%= model %>, <%= errorType %>>);
    expect(api.findById).toHaveBeenCalledWith('entity-1');
  });

  it('returns not-found when no record exists', async () => {
    const api = { findById: async (_id: string) => null };
    const repository = new <%= model %>HttpRepository(api as any);

    await expect(repository.findById('missing')).resolves.toEqual({
      ok: false,
      error: { code: 'not-found' },
    } as Result<<%= model %>, <%= errorType %>>);
  });

  it('returns not-found for a 404 response', async () => {
    const api = { findById: async (_id: string) => { throw { status: 404 }; } };
    const repository = new <%= model %>HttpRepository(api as any);

    await expect(repository.findById('missing')).resolves.toEqual({
      ok: false,
      error: { code: 'not-found' },
    } as Result<<%= model %>, <%= errorType %>>);
  });

  it('returns unexpected when loading fails', async () => {
    const api = { findById: async (_id: string) => { throw new Error('network unavailable'); } };
    const repository = new <%= model %>HttpRepository(api as any);

    await expect(repository.findById('entity-1')).resolves.toEqual({
      ok: false,
      error: { code: 'unexpected' },
    } as Result<<%= model %>, <%= errorType %>>);
  });
});
