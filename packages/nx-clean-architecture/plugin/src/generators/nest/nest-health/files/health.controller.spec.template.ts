import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  const health = { check: vi.fn() };
  const database = { pingCheck: vi.fn() };
  const controller = new HealthController(health as any, database as any);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('reports liveness without checks', async () => {
    health.check.mockResolvedValue({ status: 'ok' });

    await expect(controller.live()).resolves.toEqual({ status: 'ok' });
    expect(health.check).toHaveBeenCalledWith([]);
  });

  it('checks the database on readiness', async () => {
    health.check.mockResolvedValue({ status: 'ok' });

    await expect(controller.ready()).resolves.toEqual({ status: 'ok' });
    expect(health.check).toHaveBeenCalledWith([expect.any(Function)]);
  });
});
