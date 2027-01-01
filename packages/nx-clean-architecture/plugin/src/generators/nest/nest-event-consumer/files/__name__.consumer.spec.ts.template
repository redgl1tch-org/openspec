import { beforeEach, describe, expect, it, vi } from 'vitest';
import { <%= consumer %> } from './<%= name %>.consumer';

describe('<%= consumer %>', () => {
  const exec = vi.fn<(input: { id: string }) => Promise<void>>();
  const useCase = { exec } as any;
  const consumer = new <%= consumer %>(useCase);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('dispatches supported events to the use case', async () => {
    await consumer.handle({ version: 1, id: 'entity-1' });

    expect(exec).toHaveBeenCalledWith({ id: 'entity-1' });
  });

  it('rejects unsupported event versions', async () => {
    await expect(consumer.handle({ version: 2, id: 'entity-1' })).rejects.toThrow('Unsupported <%= name %> version');
    expect(exec).not.toHaveBeenCalled();
  });
});
