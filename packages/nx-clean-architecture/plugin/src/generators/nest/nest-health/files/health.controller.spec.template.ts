import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  const health = { check: vi.fn() };
  const http = { pingCheck: vi.fn() };
  const controller = new HealthController(health as any, http as any);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('checks the NestJS docs endpoint', async () => {
    health.check.mockResolvedValue({ status: 'ok' });

    await expect(controller.check()).resolves.toEqual({ status: 'ok' });
    expect(health.check).toHaveBeenCalledWith([expect.any(Function)]);
  });

  it('reports readiness without checks', async () => {
    health.check.mockResolvedValue({ status: 'ok' });

    await expect(controller.ready()).resolves.toEqual({ status: 'ok' });
    expect(health.check).toHaveBeenCalledWith([]);
  });
});
