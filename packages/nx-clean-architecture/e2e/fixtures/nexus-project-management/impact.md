# Impact

## Affected Projects

Nx inspection of the installer-created workspace (`pnpm nx show projects --json`) found only `@nx-clean-architecture/schema` at `packages/nx-clean-architecture/schema`. Nx reports version 24.2.0 and the installed `@nx-clean-architecture/plugin` 0.0.0-beta. No product application, service, or client exists to reuse. `@nx-clean-architecture/schema` is verification-only; the following projects are new:

- `packages/frontend/design-system` — design tokens and component specifications.
- `packages/frontend/ui` — the shared primitive UI catalog.
- `microservices/nexus` — backend API, domain workflows, persistence, authentication, and notifications.
- `packages/frontend/api-clients/nexus` — generated Angular client for the NEXUS OpenAPI contract.
- `apps/nexus` — user-facing Angular application.
- `packages/shared/arch` — shared typed Result primitives because the fresh workspace has no existing Result package.
- `docs` — isolated Zensical project; `docs/` does not exist in the installed workspace.

All listed new projects are edit projects. No product project is verification-only. The schema project is verified by the schema checks and is not modified.

## Affected Domains

- Identity and role-based access: email/password accounts, sessions, invitations, and Admin/Manager/Member/Viewer membership.
- Project and task lifecycle: budgets, dates, ownership, tasks, dependencies, comments, attachments, estimates, and audit history.
- Planning and delivery visibility: dashboard, calendar, productivity, capacity, and risk indicators.
- Notifications: in-app and email delivery for assignments, project changes, and deadlines.

## Affected Layers

- `microservices/nexus`: domain and application modules for identity, teams, projects, tasks, calendar/overview, notifications, and audit; MikroORM persistence; HTTP controllers and DTOs; email delivery adapter.
- `apps/nexus`: application pages and Angular modules for projects, tasks, teams, dashboard, calendar, notifications, and audit; module facades and API adapters.
- `packages/frontend/design-system` and `packages/frontend/ui`: shared tokens and accessible primitives, created before the app UI.
- `packages/frontend/api-clients/nexus`: generated contract adapter surface consumed only by frontend infrastructure.
- `packages/shared/arch`: generic Result primitives consumed by the frontend and backend without importing either platform.
- `docs`: workspace, app, and service documentation, isolated from runtime project imports.

## Dependencies

- `apps/nexus` → `packages/frontend/ui`, `packages/frontend/api-clients/nexus`, and `packages/shared/arch`.
- `packages/frontend/ui` → `packages/frontend/design-system`.
- `microservices/nexus` → `packages/shared/arch`.
- `packages/frontend/api-clients/nexus` is generated from `microservices/nexus` OpenAPI; only frontend infrastructure imports the client.
- `docs` has no runtime project imports. No app or service imports another project directly; business collaboration stays behind service use cases and published HTTP contracts.
- The fresh workspace has no Result, generated-client, design-system, or UI package. No new event broker is planned; task-derived state and audit changes are persisted in the service, with email delivery behind an adapter.

## Shared Packages

`packages/shared/arch` and the generated client `packages/frontend/api-clients/nexus` do not exist and are required for typed Result contracts and the Angular consumer. `packages/frontend/design-system`, `packages/frontend/ui`, and `docs/` are also missing and must be created. No other generic shared business package is justified by the current consumer set.

## API Contracts

The new NestJS service exposes authentication/session, team and membership, project, task, dashboard/calendar, notification, and audit operations. `@nestjs/swagger` generates the OpenAPI contract; `ng-openapi` generates the client at `packages/frontend/api-clients/nexus`. The new Angular app is the only known consumer. No existing HTTP or event consumer needs migration.

## Data Impact

New PostgreSQL persistence is required for users and sessions, teams and memberships, projects, tasks and dependencies, comments, attachment metadata, member capacity, notification delivery state, and actor-attributed audit entries. Schema changes require MikroORM migrations and PostgreSQL integration checks. File bytes and email transport belong behind configurable adapters; provider credentials must not be committed.

## Breaking Changes

None. The workspace has no existing NEXUS API, client, or product data to migrate.

## Risks

- The full product spans several projects and many workflows; sequence the work by stable contracts and behavior, and avoid parallel tasks with shared writes.
- Role checks must be enforced by backend use cases, not only hidden UI controls; verify denied operations as well as authorized ones.
- Progress, risk, workload, calendar, notifications, and audit can drift if task mutations partially succeed. Use transactional persistence for core state and a durable delivery boundary for email; verify persisted state on failure.
- Risk uses incomplete task estimates and weekly member capacity; test date boundaries, dependency blockers, and capacity changes.
- Attachment storage and email provider credentials are environment-specific. Keep adapters configurable and verify local/test behavior without committing secrets.
- The installer-generated workspace is Nx 24.2.0 while the schema requires Angular 22 and NestJS 12. Confirm framework versions before UI/service scaffolding; pause rather than silently accepting an incompatible generated baseline.
