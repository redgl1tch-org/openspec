# Impact

## Affected Projects
Edit `customers-service` only. Confirm the assumed project root with `pnpm nx show project customers-service --json` and inspect repository call sites before execution.

## Affected Domains
Customers owns both representations. The public repository interface remains unchanged.

## Affected Layers
Change persistence internals. Verify application consumers without editing them.

## Dependencies
No new library or project edge. The mapper stays inside the adapter.

## API Contracts
No changes to HTTP responses, clients, events or domain contracts.

## Data Impact
No schema or data migration. Preserve all column values.

## Risks
A missing optional field can break round trips. Compare both populated and null values against the baseline.
