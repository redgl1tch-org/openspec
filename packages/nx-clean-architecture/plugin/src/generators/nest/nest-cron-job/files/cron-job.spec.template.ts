import { beforeEach, describe, expect, it, vi } from 'vitest';
import { <%= className %> } from './<%= name %>.cron';

describe('<%= className %>', () => {
  const exec = vi.fn<() => Promise<void>>();
  const useCase = { exec } as any;
  const cronJob = new <%= className %>(useCase);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('runs the scheduled use case', async () => {
    exec.mockResolvedValue(undefined);

    await cronJob.handle();

    expect(exec).toHaveBeenCalledWith({});
  });
});
