# Cron jobs

Read only when this change schedules recurring work.

## When to use

Use cron jobs only for recurring, time-driven work owned by a service. Prefer commands/queries for the actual business operation; the cron handler only triggers it.

## Placement

- Module-specific: `modules/<module>/infrastructure/scheduling/<name>.cron.ts`
- Service-wide: `src/core/scheduling/<name>.cron.ts`

## Wiring

Register `ScheduleModule.forRoot()` once in the service module (or `app.module.ts`). Do not register it per feature.

## Canonical handler

```ts
import { Cron } from '@nestjs/schedule';

export class RefreshMetricsCronJob {
  constructor(private readonly refreshMetrics: RefreshMetricsCommand) {}

  @Cron('0 * * * *')
  async handle(): Promise<void> {
    await this.refreshMetrics.exec({});
  }
}
```

## Rules

- Keep business logic in use cases, not in the handler.
- Make handlers idempotent; cron may run more than once.
- Handle and log errors; do not let an unhandled rejection crash the process.
- Use a distributed lock if multiple instances must not run concurrently.

## Anti-example

```ts
@Cron('0 * * * *')
async handle() {
  // business logic and DB writes directly here
}
```

## Verification

- Unit test the handler with a fake use case.
- Integration test against the real scheduler when timing matters.